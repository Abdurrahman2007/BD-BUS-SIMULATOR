using System;
using System.IO;
using UnityEngine;
using BDBusSimulator.Data;

namespace BDBusSimulator.SaveSystem
{
    public class SaveManager : MonoBehaviour
    {
        public static SaveManager Instance { get; private set; }

        public PlayerSaveData Data { get; private set; }
        public event Action OnDataChanged;

        private string SaveFilePath => Path.Combine(Application.persistentDataPath, "bd_bus_sim_save.json");
        private string TempFilePath => Path.Combine(Application.persistentDataPath, "bd_bus_sim_save.tmp");

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);
            Load();
        }

        public void Load()
        {
            try
            {
                if (File.Exists(SaveFilePath))
                {
                    string json = File.ReadAllText(SaveFilePath);
                    var loaded = JsonUtility.FromJson<PlayerSaveData>(json);
                    if (loaded != null)
                    {
                        Data = loaded;
                        EnsureDefaults();
                        OnDataChanged?.Invoke();
                        return;
                    }
                }
            }
            catch (Exception ex)
            {
                Debug.LogWarning($"[SaveManager] Failed to load save file, creating fresh profile: {ex.Message}");
            }

            Data = CreateDefaultSave();
            Save();
        }

        public void Save()
        {
            if (Data == null) Data = CreateDefaultSave();
            Data.lastSavedUtc = DateTime.UtcNow.ToString("o");

            try
            {
                string json = JsonUtility.ToJson(Data, true);
                File.WriteAllText(TempFilePath, json);
                if (File.Exists(SaveFilePath))
                {
                    File.Delete(SaveFilePath);
                }
                File.Move(TempFilePath, SaveFilePath);
            }
            catch (Exception ex)
            {
                Debug.LogError($"[SaveManager] Failed to write save file: {ex.Message}");
            }

            OnDataChanged?.Invoke();
        }

        public void ResetProgress()
        {
            Data = CreateDefaultSave();
            Save();
        }

        public bool OwnsBus(string busId)
        {
            return Data != null && Data.ownedBusIds != null && Data.ownedBusIds.Contains(busId);
        }

        public bool TryPurchaseBus(BusDataSO bus)
        {
            if (bus == null || OwnsBus(bus.busId)) return false;
            if (Data.currencyBDT < bus.priceBDT) return false;

            Data.currencyBDT -= bus.priceBDT;
            Data.ownedBusIds.Add(bus.busId);
            Data.selectedBusId = bus.busId;
            Save();
            return true;
        }

        public bool TrySpendCurrency(int amount)
        {
            if (amount <= 0) return true;
            if (Data.currencyBDT < amount) return false;
            Data.currencyBDT -= amount;
            Save();
            return true;
        }

        public void AddCurrency(int amount)
        {
            if (amount <= 0) return;
            Data.currencyBDT += amount;
            Save();
        }

        public void SelectBus(string busId)
        {
            if (!OwnsBus(busId)) return;
            Data.selectedBusId = busId;
            Save();
        }

        private void EnsureDefaults()
        {
            if (Data.ownedBusIds == null || Data.ownedBusIds.Count == 0)
            {
                Data.ownedBusIds = new System.Collections.Generic.List<string> { "bus_dhaka_local" };
            }
            if (string.IsNullOrEmpty(Data.selectedBusId))
            {
                Data.selectedBusId = Data.ownedBusIds[0];
            }
            if (Data.profile == null) Data.profile = new PlayerProfileData();
            if (Data.settings == null) Data.settings = new SettingsData();
            if (Data.busCustomizations == null) Data.busCustomizations = new System.Collections.Generic.List<BusCustomizationRecord>();
        }

        private PlayerSaveData CreateDefaultSave()
        {
            var data = new PlayerSaveData();
            #if UNITY_ANDROID || UNITY_IOS
            data.settings.graphicsPreset = GraphicsPreset.Medium;
            data.settings.controlScheme = ControlSchemeType.TouchButtons;
            data.settings.targetFrameRate = 60;
            #else
            data.settings.graphicsPreset = GraphicsPreset.High;
            data.settings.controlScheme = ControlSchemeType.KeyboardMouse;
            data.settings.targetFrameRate = 60;
            #endif
            return data;
        }
    }
}
