using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.Showcase;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.MainMenu
{
    public class MainMenuPanel : UIPanel
    {
        [SerializeField] private Text activeBusBadgeText;
        [SerializeField] private Button playButton;
        [SerializeField] private Button garageButton;
        [SerializeField] private Button busShopButton;
        [SerializeField] private Button profileButton;
        [SerializeField] private Button settingsButton;
        [SerializeField] private Button exitButton;

        public void BindUI(Text busBadge, Button play, Button garage, Button shop, Button profile, Button settings, Button exit)
        {
            activeBusBadgeText = busBadge;
            playButton = play;
            garageButton = garage;
            busShopButton = shop;
            profileButton = profile;
            settingsButton = settings;
            exitButton = exit;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            if (playButton != null)
            {
                playButton.onClick.RemoveAllListeners();
                playButton.onClick.AddListener(() => UINavigationManager.Instance.OpenPanel(MenuPanelId.GameModes));
            }
            if (garageButton != null)
            {
                garageButton.onClick.RemoveAllListeners();
                garageButton.onClick.AddListener(() => UINavigationManager.Instance.OpenPanel(MenuPanelId.Garage));
            }
            if (busShopButton != null)
            {
                busShopButton.onClick.RemoveAllListeners();
                busShopButton.onClick.AddListener(() => UINavigationManager.Instance.OpenPanel(MenuPanelId.BusShop));
            }
            if (profileButton != null)
            {
                profileButton.onClick.RemoveAllListeners();
                profileButton.onClick.AddListener(() => UINavigationManager.Instance.OpenPanel(MenuPanelId.PlayerProfile));
            }
            if (settingsButton != null)
            {
                settingsButton.onClick.RemoveAllListeners();
                settingsButton.onClick.AddListener(() => UINavigationManager.Instance.OpenPanel(MenuPanelId.Settings));
            }
            if (exitButton != null)
            {
                exitButton.onClick.RemoveAllListeners();
                exitButton.onClick.AddListener(OnExitClicked);
            }
        }

        protected override void OnShow()
        {
            var bus = GameStateManager.Instance != null ? GameStateManager.Instance.GetActiveBus() : null;
            if (activeBusBadgeText != null && bus != null)
            {
                activeBusBadgeText.text = $"ACTIVE COACH: {bus.displayName.ToUpper()}  ({(bus.hasAC ? "AC" : "NON-AC")})";
            }
            if (BusShowcaseController.Instance != null && bus != null)
            {
                BusShowcaseController.Instance.ShowBus(bus);
            }
        }

        private void OnExitClicked()
        {
            if (SaveSystem.SaveManager.Instance != null)
            {
                SaveSystem.SaveManager.Instance.Save();
            }
            #if UNITY_EDITOR
            UnityEditor.EditorApplication.isPlaying = false;
            #else
            Application.Quit();
            #endif
        }
    }
}
