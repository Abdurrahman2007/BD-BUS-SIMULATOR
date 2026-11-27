using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.PlayFlow
{
    public class MissionBriefingPanel : UIPanel
    {
        [SerializeField] private Text briefingSummaryText;
        [SerializeField] private Button startMissionButton;
        [SerializeField] private Button backButton;

        public void BindUI(Text summaryTxt, Button startBtn, Button backBtn)
        {
            briefingSummaryText = summaryTxt;
            startMissionButton = startBtn;
            backButton = backBtn;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            if (startMissionButton != null)
            {
                startMissionButton.onClick.RemoveAllListeners();
                startMissionButton.onClick.AddListener(() =>
                {
                    AudioManager.Instance?.PlayClick();
                    GameStateManager.Instance?.LaunchSelectedMission();
                });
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
            if (gsm == null || briefingSummaryText == null) return;

            var bus = gsm.GetActiveBus();
            var map = gsm.SelectedMap;
            var route = gsm.SelectedRoute;

            briefingSummaryText.text =
                $"MODE: {gsm.SelectedGameMode}\n" +
                $"COACH: {(bus != null ? bus.displayName : "Unassigned")}\n" +
                $"MAP: {(map != null ? map.displayName : "Bangladesh")}\n" +
                $"ROUTE: {(route != null ? route.routeName : "Standard Route")}\n" +
                $"DISTANCE: {(route != null ? route.distanceKm.ToString("0.0") + " km" : "-")}\n" +
                $"PAYOUT: {(route != null ? "BDT " + route.rewardBDT.ToString("N0") : "-")}\n\n" +
                $"DISPATCH NOTES:\n{(route != null ? route.briefingNotes : "Ready for departure.")}";
        }
    }
}
