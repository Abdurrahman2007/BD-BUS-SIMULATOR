using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.PlayFlow
{
    public class MapSelectionPanel : UIPanel
    {
        [SerializeField] private Text mapTitleText;
        [SerializeField] private Text mapDetailsText;
        [SerializeField] private Button prevMapButton;
        [SerializeField] private Button nextMapButton;
        [SerializeField] private Button continueButton;
        [SerializeField] private Button backButton;

        private int currentIndex;

        public void BindUI(Text titleTxt, Text detailsTxt, Button prevBtn, Button nextBtn, Button continueBtn, Button backBtn)
        {
            mapTitleText = titleTxt;
            mapDetailsText = detailsTxt;
            prevMapButton = prevBtn;
            nextMapButton = nextBtn;
            continueButton = continueBtn;
            backButton = backBtn;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            if (prevMapButton != null)
            {
                prevMapButton.onClick.RemoveAllListeners();
                prevMapButton.onClick.AddListener(() => Step(-1));
            }
            if (nextMapButton != null)
            {
                nextMapButton.onClick.RemoveAllListeners();
                nextMapButton.onClick.AddListener(() => Step(1));
            }
            if (continueButton != null)
            {
                continueButton.onClick.RemoveAllListeners();
                continueButton.onClick.AddListener(OnConfirmMap);
            }
            if (backButton != null)
            {
                backButton.onClick.RemoveAllListeners();
                backButton.onClick.AddListener(() => UINavigationManager.Instance.GoBack());
            }
        }

        protected override void OnShow()
        {
            DisplayCurrent();
        }

        private List<MapDataSO> GetMaps()
        {
            return GameStateManager.Instance != null && GameStateManager.Instance.Catalog != null
                ? GameStateManager.Instance.Catalog.maps
                : new List<MapDataSO>();
        }

        private void Step(int delta)
        {
            var maps = GetMaps();
            if (maps.Count == 0) return;
            currentIndex = (currentIndex + delta + maps.Count) % maps.Count;
            AudioManager.Instance?.PlayClick();
            DisplayCurrent();
        }

        private void DisplayCurrent()
        {
            var maps = GetMaps();
            if (maps.Count == 0) return;
            currentIndex = Mathf.Clamp(currentIndex, 0, maps.Count - 1);
            var map = maps[currentIndex];

            if (mapTitleText != null) mapTitleText.text = $"{map.displayName} ({currentIndex + 1}/{maps.Count})";
            if (mapDetailsText != null)
            {
                mapDetailsText.text =
                    $"Region: {map.regionTag}\n" +
                    $"Weather: {map.defaultWeather}  |  Traffic: {map.trafficDensity}/5  |  Difficulty: {map.difficultyStars}/5\n\n" +
                    $"{map.description}";
            }
        }

        private void OnConfirmMap()
        {
            var maps = GetMaps();
            if (maps.Count == 0) return;
            if (GameStateManager.Instance != null)
            {
                GameStateManager.Instance.SelectedMap = maps[currentIndex];
            }
            UINavigationManager.Instance.OpenPanel(MenuPanelId.RouteSelection);
        }
    }
}
