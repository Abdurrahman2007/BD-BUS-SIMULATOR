using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.SaveSystem;
using BDBusSimulator.Showcase;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.Garage
{
    public class GaragePanel : UIPanel
    {
        [SerializeField] private Text busNameText;
        [SerializeField] private Text busCategoryText;
        [SerializeField] private Text busSpecsText;
        [SerializeField] private Text selectButtonText;
        [SerializeField] private Button prevBusButton;
        [SerializeField] private Button nextBusButton;
        [SerializeField] private Button selectBusButton;
        [SerializeField] private Button customizeButton;
        [SerializeField] private Button openShopButton;
        [SerializeField] private Button backButton;

        private readonly List<BusDataSO> ownedBuses = new List<BusDataSO>();
        private int currentIndex;

        public void BindUI(Text nameTxt, Text catTxt, Text specsTxt, Text selectTxt,
            Button prevBtn, Button nextBtn, Button selectBtn, Button customizeBtn, Button shopBtn, Button backBtn)
        {
            busNameText = nameTxt;
            busCategoryText = catTxt;
            busSpecsText = specsTxt;
            selectButtonText = selectTxt;
            prevBusButton = prevBtn;
            nextBusButton = nextBtn;
            selectBusButton = selectBtn;
            customizeButton = customizeBtn;
            openShopButton = shopBtn;
            backButton = backBtn;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            if (prevBusButton != null)
            {
                prevBusButton.onClick.RemoveAllListeners();
                prevBusButton.onClick.AddListener(() => StepBus(-1));
            }
            if (nextBusButton != null)
            {
                nextBusButton.onClick.RemoveAllListeners();
                nextBusButton.onClick.AddListener(() => StepBus(1));
            }
            if (selectBusButton != null)
            {
                selectBusButton.onClick.RemoveAllListeners();
                selectBusButton.onClick.AddListener(OnSelectActiveBus);
            }
            if (customizeButton != null)
            {
                customizeButton.onClick.RemoveAllListeners();
                customizeButton.onClick.AddListener(() =>
                {
                    OnSelectActiveBus();
                    UINavigationManager.Instance.OpenPanel(MenuPanelId.BusCustomization);
                });
            }
            if (openShopButton != null)
            {
                openShopButton.onClick.RemoveAllListeners();
                openShopButton.onClick.AddListener(() => UINavigationManager.Instance.OpenPanel(MenuPanelId.BusShop));
            }
            if (backButton != null)
            {
                backButton.onClick.RemoveAllListeners();
                backButton.onClick.AddListener(() => UINavigationManager.Instance.GoBack());
            }
        }

        protected override void OnShow()
        {
            RefreshOwnedList();
            DisplayCurrentBus();
        }

        private void RefreshOwnedList()
        {
            ownedBuses.Clear();
            var catalog = GameStateManager.Instance != null ? GameStateManager.Instance.Catalog : null;
            if (catalog == null) return;

            string activeId = SaveManager.Instance != null ? SaveManager.Instance.Data.selectedBusId : "";
            for (int i = 0; i < catalog.buses.Count; i++)
            {
                var bus = catalog.buses[i];
                if (bus != null && (SaveManager.Instance == null || SaveManager.Instance.OwnsBus(bus.busId)))
                {
                    ownedBuses.Add(bus);
                    if (bus.busId == activeId) currentIndex = ownedBuses.Count - 1;
                }
            }
            currentIndex = Mathf.Clamp(currentIndex, 0, Mathf.Max(0, ownedBuses.Count - 1));
        }

        private void StepBus(int delta)
        {
            if (ownedBuses.Count <= 1) return;
            currentIndex = (currentIndex + delta + ownedBuses.Count) % ownedBuses.Count;
            if (AudioManager.Instance != null) AudioManager.Instance.PlayClick();
            DisplayCurrentBus();
        }

        private void DisplayCurrentBus()
        {
            if (ownedBuses.Count == 0) return;
            var bus = ownedBuses[currentIndex];

            if (busNameText != null) busNameText.text = $"{bus.displayName} ({currentIndex + 1}/{ownedBuses.Count})";
            if (busCategoryText != null) busCategoryText.text = $"{bus.manufacturer}  |  {bus.category}  |  {(bus.hasAC ? "AC" : "Non-AC")}";
            if (busSpecsText != null)
            {
                busSpecsText.text =
                    $"Top Speed: {bus.topSpeedKmh:0} km/h\n" +
                    $"Engine Power: {bus.horsepower:0} HP\n" +
                    $"Capacity: {bus.passengerCapacity} Seats\n" +
                    $"Fuel Tank: {bus.fuelCapacityLiters:0} L\n" +
                    $"Handling: {bus.handlingRating:0.0}/10  |  Braking: {bus.brakingRating:0.0}/10\n\n" +
                    $"{bus.description}";
            }

            bool isEquipped = SaveManager.Instance != null && SaveManager.Instance.Data.selectedBusId == bus.busId;
            if (selectButtonText != null) selectButtonText.text = isEquipped ? "EQUIPPED" : "EQUIP BUS";
            if (selectBusButton != null) selectBusButton.interactable = !isEquipped;

            if (BusShowcaseController.Instance != null)
            {
                BusShowcaseController.Instance.ShowBus(bus);
            }
        }

        private void OnSelectActiveBus()
        {
            if (ownedBuses.Count == 0 || SaveManager.Instance == null) return;
            SaveManager.Instance.SelectBus(ownedBuses[currentIndex].busId);
            if (AudioManager.Instance != null) AudioManager.Instance.PlayClick();
            DisplayCurrentBus();
        }
    }
}
