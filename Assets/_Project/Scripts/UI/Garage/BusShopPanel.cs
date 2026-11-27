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
    public class BusShopPanel : UIPanel
    {
        [SerializeField] private Text busNameText;
        [SerializeField] private Text priceText;
        [SerializeField] private Text specsText;
        [SerializeField] private Text statusFeedbackText;
        [SerializeField] private Text actionButtonText;
        [SerializeField] private Button prevButton;
        [SerializeField] private Button nextButton;
        [SerializeField] private Button buyOrEquipButton;
        [SerializeField] private Button backButton;

        private int currentIndex;

        public void BindUI(Text nameTxt, Text priceTxt, Text specsTxt, Text feedbackTxt, Text actionTxt,
            Button prevBtn, Button nextBtn, Button actionBtn, Button backBtn)
        {
            busNameText = nameTxt;
            priceText = priceTxt;
            specsText = specsTxt;
            statusFeedbackText = feedbackTxt;
            actionButtonText = actionTxt;
            prevButton = prevBtn;
            nextButton = nextBtn;
            buyOrEquipButton = actionBtn;
            backButton = backBtn;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            if (prevButton != null)
            {
                prevButton.onClick.RemoveAllListeners();
                prevButton.onClick.AddListener(() => Step(-1));
            }
            if (nextButton != null)
            {
                nextButton.onClick.RemoveAllListeners();
                nextButton.onClick.AddListener(() => Step(1));
            }
            if (buyOrEquipButton != null)
            {
                buyOrEquipButton.onClick.RemoveAllListeners();
                buyOrEquipButton.onClick.AddListener(OnBuyOrEquip);
            }
            if (backButton != null)
            {
                backButton.onClick.RemoveAllListeners();
                backButton.onClick.AddListener(() => UINavigationManager.Instance.GoBack());
            }
        }

        protected override void OnShow()
        {
            if (statusFeedbackText != null) statusFeedbackText.text = "Drag 3D view to inspect coach exterior.";
            DisplayCurrent();
        }

        private List<BusDataSO> GetAllBuses()
        {
            return GameStateManager.Instance != null && GameStateManager.Instance.Catalog != null
                ? GameStateManager.Instance.Catalog.buses
                : new List<BusDataSO>();
        }

        private void Step(int delta)
        {
            var buses = GetAllBuses();
            if (buses.Count == 0) return;
            currentIndex = (currentIndex + delta + buses.Count) % buses.Count;
            if (AudioManager.Instance != null) AudioManager.Instance.PlayClick();
            DisplayCurrent();
        }

        private void DisplayCurrent()
        {
            var buses = GetAllBuses();
            if (buses.Count == 0) return;
            currentIndex = Mathf.Clamp(currentIndex, 0, buses.Count - 1);
            var bus = buses[currentIndex];

            bool owned = SaveManager.Instance != null && SaveManager.Instance.OwnsBus(bus.busId);
            bool equipped = SaveManager.Instance != null && SaveManager.Instance.Data.selectedBusId == bus.busId;

            if (busNameText != null) busNameText.text = $"{bus.displayName} ({currentIndex + 1}/{buses.Count})";
            if (priceText != null) priceText.text = owned ? "OWNED" : $"PRICE: BDT {bus.priceBDT:N0}";
            if (specsText != null)
            {
                specsText.text =
                    $"Type: {bus.category}  |  {(bus.hasAC ? "AC" : "Non-AC")}{(bus.isDoubleDecker ? " Double-Decker" : "")}\n" +
                    $"Top Speed: {bus.topSpeedKmh:0} km/h  |  Power: {bus.horsepower:0} HP\n" +
                    $"Seats: {bus.passengerCapacity}  |  Fuel: {bus.fuelCapacityLiters:0} L\n\n" +
                    $"{bus.description}";
            }

            if (actionButtonText != null)
            {
                actionButtonText.text = equipped ? "EQUIPPED" : (owned ? "EQUIP BUS" : $"BUY (BDT {bus.priceBDT:N0})");
            }
            if (buyOrEquipButton != null)
            {
                buyOrEquipButton.interactable = !equipped;
            }

            if (BusShowcaseController.Instance != null)
            {
                BusShowcaseController.Instance.ShowBus(bus);
            }
        }

        private void OnBuyOrEquip()
        {
            var buses = GetAllBuses();
            if (buses.Count == 0 || SaveManager.Instance == null) return;
            var bus = buses[currentIndex];

            if (SaveManager.Instance.OwnsBus(bus.busId))
            {
                SaveManager.Instance.SelectBus(bus.busId);
                if (statusFeedbackText != null) statusFeedbackText.text = $"{bus.displayName} equipped as active coach.";
                if (AudioManager.Instance != null) AudioManager.Instance.PlayClick();
            }
            else if (SaveManager.Instance.TryPurchaseBus(bus))
            {
                if (statusFeedbackText != null) statusFeedbackText.text = $"Purchased {bus.displayName}! Saved to Garage.";
                if (AudioManager.Instance != null) AudioManager.Instance.PlayPurchase();
            }
            else
            {
                if (statusFeedbackText != null) statusFeedbackText.text = $"Not enough BDT! Need BDT {bus.priceBDT:N0}.";
                if (AudioManager.Instance != null) AudioManager.Instance.PlayError();
            }

            DisplayCurrent();
        }
    }
}
