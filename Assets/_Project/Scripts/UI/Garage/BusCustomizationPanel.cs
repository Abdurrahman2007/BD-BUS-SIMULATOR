using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.SaveSystem;
using BDBusSimulator.Showcase;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.Garage
{
    public class BusCustomizationPanel : UIPanel
    {
        [SerializeField] private Text titleText;
        [SerializeField] private Text upgradeStatusText;
        [SerializeField] private Button[] bodyColorButtons;
        [SerializeField] private Button[] accentColorButtons;
        [SerializeField] private Toggle ledNameplateToggle;
        [SerializeField] private Button upgradeEngineButton;
        [SerializeField] private Button upgradeBrakeButton;
        [SerializeField] private Button backButton;

        private static readonly string[] BodyPaletteHex =
        {
            "#0D8EC7", // Bengal Sky Blue
            "#0E6B47", // Bangladesh Emerald Green
            "#C4272D", // Dhaka Crimson Red
            "#F0F4F8", // Pearl Coach White
            "#1E293B"  // Midnight Highway Slate
        };

        private static readonly string[] AccentPaletteHex =
        {
            "#F5B81D", // Marigold Gold
            "#FFFFFF", // Pure White
            "#DC2626", // Signal Red
            "#10B981"  // Teal Accent
        };

        private const int UpgradeCostBDT = 8000;

        public void BindUI(Text title, Text status, Button[] bodyBtns, Button[] accentBtns,
            Toggle ledToggle, Button engineBtn, Button brakeBtn, Button backBtn)
        {
            titleText = title;
            upgradeStatusText = status;
            bodyColorButtons = bodyBtns;
            accentColorButtons = accentBtns;
            ledNameplateToggle = ledToggle;
            upgradeEngineButton = engineBtn;
            upgradeBrakeButton = brakeBtn;
            backButton = backBtn;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            if (bodyColorButtons != null)
            {
                for (int i = 0; i < bodyColorButtons.Length && i < BodyPaletteHex.Length; i++)
                {
                    int idx = i;
                    if (bodyColorButtons[i] == null) continue;
                    bodyColorButtons[i].onClick.RemoveAllListeners();
                    bodyColorButtons[i].onClick.AddListener(() => SetBodyColor(BodyPaletteHex[idx]));
                }
            }

            if (accentColorButtons != null)
            {
                for (int i = 0; i < accentColorButtons.Length && i < AccentPaletteHex.Length; i++)
                {
                    int idx = i;
                    if (accentColorButtons[i] == null) continue;
                    accentColorButtons[i].onClick.RemoveAllListeners();
                    accentColorButtons[i].onClick.AddListener(() => SetAccentColor(AccentPaletteHex[idx]));
                }
            }

            if (ledNameplateToggle != null)
            {
                ledNameplateToggle.onValueChanged.RemoveAllListeners();
                ledNameplateToggle.onValueChanged.AddListener(OnLedToggled);
            }

            if (upgradeEngineButton != null)
            {
                upgradeEngineButton.onClick.RemoveAllListeners();
                upgradeEngineButton.onClick.AddListener(() => UpgradePart(true));
            }

            if (upgradeBrakeButton != null)
            {
                upgradeBrakeButton.onClick.RemoveAllListeners();
                upgradeBrakeButton.onClick.AddListener(() => UpgradePart(false));
            }

            if (backButton != null)
            {
                backButton.onClick.RemoveAllListeners();
                backButton.onClick.AddListener(() => UINavigationManager.Instance.GoBack());
            }
        }

        protected override void OnShow()
        {
            RefreshUI();
        }

        private void RefreshUI()
        {
            var bus = GameStateManager.Instance != null ? GameStateManager.Instance.GetActiveBus() : null;
            if (bus == null || SaveManager.Instance == null) return;

            var rec = SaveManager.Instance.Data.GetOrCreateCustomization(bus.busId, bus.defaultBodyColor, bus.defaultAccentColor);
            if (titleText != null) titleText.text = $"CUSTOMIZE: {bus.displayName.ToUpper()}";
            if (ledNameplateToggle != null) ledNameplateToggle.SetIsOnWithoutNotify(rec.ledNameplateEnabled);
            if (upgradeStatusText != null)
            {
                upgradeStatusText.text = $"Engine Lv.{rec.engineUpgradeLevel}/5  |  Brakes Lv.{rec.brakeUpgradeLevel}/5\nUpgrade Cost: BDT {UpgradeCostBDT:N0}";
            }
        }

        private void SetBodyColor(string hex)
        {
            var bus = GameStateManager.Instance.GetActiveBus();
            if (bus == null || SaveManager.Instance == null) return;
            var rec = SaveManager.Instance.Data.GetOrCreateCustomization(bus.busId, bus.defaultBodyColor, bus.defaultAccentColor);
            rec.bodyColorHex = hex;
            SaveManager.Instance.Save();
            BusShowcaseController.Instance?.RefreshActiveBusAppearance(bus);
            AudioManager.Instance?.PlayClick();
        }

        private void SetAccentColor(string hex)
        {
            var bus = GameStateManager.Instance.GetActiveBus();
            if (bus == null || SaveManager.Instance == null) return;
            var rec = SaveManager.Instance.Data.GetOrCreateCustomization(bus.busId, bus.defaultBodyColor, bus.defaultAccentColor);
            rec.accentColorHex = hex;
            SaveManager.Instance.Save();
            BusShowcaseController.Instance?.RefreshActiveBusAppearance(bus);
            AudioManager.Instance?.PlayClick();
        }

        private void OnLedToggled(bool isOn)
        {
            var bus = GameStateManager.Instance.GetActiveBus();
            if (bus == null || SaveManager.Instance == null) return;
            var rec = SaveManager.Instance.Data.GetOrCreateCustomization(bus.busId, bus.defaultBodyColor, bus.defaultAccentColor);
            rec.ledNameplateEnabled = isOn;
            SaveManager.Instance.Save();
            BusShowcaseController.Instance?.RefreshActiveBusAppearance(bus);
        }

        private void UpgradePart(bool isEngine)
        {
            var bus = GameStateManager.Instance.GetActiveBus();
            if (bus == null || SaveManager.Instance == null) return;
            var rec = SaveManager.Instance.Data.GetOrCreateCustomization(bus.busId, bus.defaultBodyColor, bus.defaultAccentColor);

            int currentLv = isEngine ? rec.engineUpgradeLevel : rec.brakeUpgradeLevel;
            if (currentLv >= 5)
            {
                if (upgradeStatusText != null) upgradeStatusText.text = "Already at Maximum Level (5/5).";
                return;
            }

            if (!SaveManager.Instance.TrySpendCurrency(UpgradeCostBDT))
            {
                if (upgradeStatusText != null) upgradeStatusText.text = $"Insufficient BDT. Need BDT {UpgradeCostBDT:N0}.";
                AudioManager.Instance?.PlayError();
                return;
            }

            if (isEngine) rec.engineUpgradeLevel++;
            else rec.brakeUpgradeLevel++;
            SaveManager.Instance.Save();
            AudioManager.Instance?.PlayPurchase();
            RefreshUI();
        }
    }
}
