using System;
using System.Collections.Generic;
using UnityEngine;
using BDBusSimulator.Data;

namespace BDBusSimulator.SaveSystem
{
    [Serializable]
    public class BusCustomizationRecord
    {
        public string busId;
        public string bodyColorHex = "#148FC7";
        public string accentColorHex = "#F2B81F";
        public int liveryIndex = 0;
        public int engineUpgradeLevel = 1;
        public int brakeUpgradeLevel = 1;
        public bool ledNameplateEnabled = true;
    }

    [Serializable]
    public class SettingsData
    {
        public GraphicsPreset graphicsPreset = GraphicsPreset.High;
        public int targetFrameRate = 60;
        public int resolutionIndex = 0;
        public bool fullscreen = true;
        public bool shadowsEnabled = true;
        public float renderScale = 1.0f;

        public float masterVolume = 0.85f;
        public float musicVolume = 0.65f;
        public float sfxVolume = 0.90f;

        public ControlSchemeType controlScheme = ControlSchemeType.TouchButtons;
        public float steeringSensitivity = 1.0f;
        public bool autoTransmission = true;
        public bool invertCameraY = false;
    }

    [Serializable]
    public class PlayerProfileData
    {
        public string driverName = "Captain BD";
        public string companyName = "Bengal Express Lines";
        public int level = 1;
        public int experienceXP = 0;
        public int completedTrips = 0;
        public float totalDistanceKm = 0f;
        public int passengersCarried = 0;
    }

    [Serializable]
    public class PlayerSaveData
    {
        public int saveVersion = 1;
        public int currencyBDT = 50000;
        public string selectedBusId = "bus_dhaka_local";
        public List<string> ownedBusIds = new List<string> { "bus_dhaka_local" };
        public List<BusCustomizationRecord> busCustomizations = new List<BusCustomizationRecord>();
        public PlayerProfileData profile = new PlayerProfileData();
        public SettingsData settings = new SettingsData();
        public string lastSavedUtc = "";

        public BusCustomizationRecord GetOrCreateCustomization(string busId, Color defaultBody, Color defaultAccent)
        {
            for (int i = 0; i < busCustomizations.Count; i++)
            {
                if (busCustomizations[i].busId == busId)
                {
                    return busCustomizations[i];
                }
            }

            var rec = new BusCustomizationRecord
            {
                busId = busId,
                bodyColorHex = "#" + ColorUtility.ToHtmlStringRGB(defaultBody),
                accentColorHex = "#" + ColorUtility.ToHtmlStringRGB(defaultAccent),
                liveryIndex = 0,
                engineUpgradeLevel = 1,
                brakeUpgradeLevel = 1,
                ledNameplateEnabled = true
            };
            busCustomizations.Add(rec);
            return rec;
        }
    }
}
