using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.SaveSystem;

namespace BDBusSimulator.GameplayStub
{
    /// <summary>
    /// Stage 1 verified landing scene for Play Flow testing.
    /// Displays the selected Bus, Mode, Map, Route, and lets the user test the Pause Menu & Return to Garage.
    /// Stage 2 will replace this stub with the full 3D Bangladesh Driving World & Bus Physics.
    /// </summary>
    public class GameplaySessionStub : MonoBehaviour
    {
        [SerializeField] private Text sessionSummaryText;

        public void BindUI(Text summaryText)
        {
            sessionSummaryText = summaryText;
            RefreshSummary();
        }

        private void Start()
        {
            RefreshSummary();
        }

        private void RefreshSummary()
        {
            if (sessionSummaryText == null) return;

            var gsm = GameStateManager.Instance;
            string busName = gsm != null && gsm.GetActiveBus() != null ? gsm.GetActiveBus().displayName : "Padma Express AC";
            string modeName = gsm != null ? gsm.SelectedGameMode.ToString() : "Career";
            string mapName = gsm != null && gsm.SelectedMap != null ? gsm.SelectedMap.displayName : "Dhaka Division";
            string routeName = gsm != null && gsm.SelectedRoute != null ? gsm.SelectedRoute.routeName : "Sayedabad -> Padma Bridge";
            string controlScheme = SaveManager.Instance != null ? SaveManager.Instance.Data.settings.controlScheme.ToString() : "TouchButtons";

            sessionSummaryText.text =
                $"STAGE 1 GAMEPLAY HANDOFF READY\n\n" +
                $"Active Bus: {busName}\n" +
                $"Game Mode: {modeName}\n" +
                $"Map: {mapName}\n" +
                $"Route: {routeName}\n" +
                $"Control Mode: {controlScheme}\n\n" +
                $"Press ESC or tap PAUSE to test the Pause Menu and return to Main Menu.\n" +
                $"Stage 2 will mount the 3D Bangladesh highway, PBR cockpit, and IBusController physics here.";
        }
    }
}
