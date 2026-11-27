using System.Collections.Generic;
using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.PlayFlow
{
    public class RouteSelectionPanel : UIPanel
    {
        [SerializeField] private Text routeNameText;
        [SerializeField] private Text routeDetailsText;
        [SerializeField] private Button prevRouteButton;
        [SerializeField] private Button nextRouteButton;
        [SerializeField] private Button continueButton;
        [SerializeField] private Button backButton;

        private List<RouteDataSO> activeRoutes = new List<RouteDataSO>();
        private int currentIndex;

        public void BindUI(Text nameTxt, Text detailsTxt, Button prevBtn, Button nextBtn, Button continueBtn, Button backBtn)
        {
            routeNameText = nameTxt;
            routeDetailsText = detailsTxt;
            prevRouteButton = prevBtn;
            nextRouteButton = nextBtn;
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
            if (prevRouteButton != null)
            {
                prevRouteButton.onClick.RemoveAllListeners();
                prevRouteButton.onClick.AddListener(() => Step(-1));
            }
            if (nextRouteButton != null)
            {
                nextRouteButton.onClick.RemoveAllListeners();
                nextRouteButton.onClick.AddListener(() => Step(1));
            }
            if (continueButton != null)
            {
                continueButton.onClick.RemoveAllListeners();
                continueButton.onClick.AddListener(OnConfirmRoute);
            }
            if (backButton != null)
            {
                backButton.onClick.RemoveAllListeners();
                backButton.onClick.AddListener(() => UINavigationManager.Instance.GoBack());
            }
        }

        protected override void OnShow()
        {
            var gsm = GameStateManager.Instance;
            string mapId = gsm != null && gsm.SelectedMap != null ? gsm.SelectedMap.mapId : "";
            activeRoutes = gsm != null && gsm.Catalog != null
                ? gsm.Catalog.GetRoutesForMap(mapId)
                : new List<RouteDataSO>();
            currentIndex = 0;
            DisplayCurrent();
        }

        private void Step(int delta)
        {
            if (activeRoutes.Count <= 1) return;
            currentIndex = (currentIndex + delta + activeRoutes.Count) % activeRoutes.Count;
            AudioManager.Instance?.PlayClick();
            DisplayCurrent();
        }

        private void DisplayCurrent()
        {
            if (activeRoutes.Count == 0) return;
            var r = activeRoutes[currentIndex];
            if (routeNameText != null) routeNameText.text = $"{r.routeName} ({currentIndex + 1}/{activeRoutes.Count})";
            if (routeDetailsText != null)
            {
                routeDetailsText.text =
                    $"Origin: {r.originTerminal}\n" +
                    $"Destination: {r.destinationTerminal}\n" +
                    $"Distance: {r.distanceKm:0.0} km  |  Est. Time: {r.estimatedMinutes} min  |  Stops: {r.stopsCount}\n" +
                    $"Reward: BDT {r.rewardBDT:N0}  |  +{r.rewardXP} XP\n\n" +
                    $"{r.briefingNotes}";
            }
        }

        private void OnConfirmRoute()
        {
            if (activeRoutes.Count > 0 && GameStateManager.Instance != null)
            {
                GameStateManager.Instance.SelectedRoute = activeRoutes[currentIndex];
            }
            UINavigationManager.Instance.OpenPanel(MenuPanelId.MissionBriefing);
        }
    }
}
