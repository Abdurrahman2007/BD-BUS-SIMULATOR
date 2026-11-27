using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;

namespace BDBusSimulator.UI.Gameplay
{
    public class PauseMenuController : MonoBehaviour
    {
        [SerializeField] private GameObject pauseOverlay;
        [SerializeField] private Button pauseTriggerButton;
        [SerializeField] private Button resumeButton;
        [SerializeField] private Button restartButton;
        [SerializeField] private Button mainMenuButton;

        private bool isPaused;

        public void BindUI(GameObject overlay, Button pauseBtn, Button resumeBtn, Button restartBtn, Button menuBtn)
        {
            pauseOverlay = overlay;
            pauseTriggerButton = pauseBtn;
            resumeButton = resumeBtn;
            restartButton = restartBtn;
            mainMenuButton = menuBtn;
            WireEvents();
            SetPaused(false);
        }

        private void Start()
        {
            WireEvents();
            SetPaused(false);
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.Escape))
            {
                SetPaused(!isPaused);
            }
        }

        private void WireEvents()
        {
            if (pauseTriggerButton != null)
            {
                pauseTriggerButton.onClick.RemoveAllListeners();
                pauseTriggerButton.onClick.AddListener(() => SetPaused(true));
            }
            if (resumeButton != null)
            {
                resumeButton.onClick.RemoveAllListeners();
                resumeButton.onClick.AddListener(() => SetPaused(false));
            }
            if (restartButton != null)
            {
                restartButton.onClick.RemoveAllListeners();
                restartButton.onClick.AddListener(() =>
                {
                    SetPaused(false);
                    GameStateManager.Instance?.LaunchSelectedMission();
                });
            }
            if (mainMenuButton != null)
            {
                mainMenuButton.onClick.RemoveAllListeners();
                mainMenuButton.onClick.AddListener(() =>
                {
                    SetPaused(false);
                    GameStateManager.Instance?.ReturnToMainMenu();
                });
            }
        }

        public void SetPaused(bool paused)
        {
            isPaused = paused;
            Time.timeScale = isPaused ? 0f : 1f;
            if (pauseOverlay != null) pauseOverlay.SetActive(isPaused);
        }
    }
}
