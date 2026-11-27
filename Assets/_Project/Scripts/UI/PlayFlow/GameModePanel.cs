using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.PlayFlow
{
    public class GameModePanel : UIPanel
    {
        [SerializeField] private Button careerButton;
        [SerializeField] private Button freeDriveButton;
        [SerializeField] private Button passengerTransportButton;
        [SerializeField] private Button timeChallengeButton;
        [SerializeField] private Button multiplayerButton;
        [SerializeField] private Text modeDescriptionText;
        [SerializeField] private Button backButton;

        public void BindUI(Button career, Button freeDrive, Button passenger, Button timeChallenge,
            Button multiplayer, Text descText, Button backBtn)
        {
            careerButton = career;
            freeDriveButton = freeDrive;
            passengerTransportButton = passenger;
            timeChallengeButton = timeChallenge;
            multiplayerButton = multiplayer;
            modeDescriptionText = descText;
            backButton = backBtn;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            BindMode(careerButton, GameModeType.Career);
            BindMode(freeDriveButton, GameModeType.FreeDrive);
            BindMode(passengerTransportButton, GameModeType.PassengerTransport);
            BindMode(timeChallengeButton, GameModeType.TimeChallenge);

            if (multiplayerButton != null)
            {
                multiplayerButton.onClick.RemoveAllListeners();
                multiplayerButton.onClick.AddListener(() =>
                {
                    if (modeDescriptionText != null)
                    {
                        modeDescriptionText.text = "Multiplayer Convoy Mode is architected for a future release (Netcode/Relay integration). Choose Career, Free Drive, Passenger Transport, or Time Challenge to proceed.";
                    }
                    AudioManager.Instance?.PlayError();
                });
            }

            if (backButton != null)
            {
                backButton.onClick.RemoveAllListeners();
                backButton.onClick.AddListener(() => UINavigationManager.Instance.GoBack());
            }
        }

        private void BindMode(Button btn, GameModeType mode)
        {
            if (btn == null) return;
            btn.onClick.RemoveAllListeners();
            btn.onClick.AddListener(() =>
            {
                if (GameStateManager.Instance != null)
                {
                    GameStateManager.Instance.SelectedGameMode = mode;
                }
                UINavigationManager.Instance.OpenPanel(MenuPanelId.MapSelection);
            });
        }

        protected override void OnShow()
        {
            if (modeDescriptionText != null)
            {
                modeDescriptionText.text = "Select a Bangladesh driving mode to choose your map and route.";
            }
        }
    }
}
