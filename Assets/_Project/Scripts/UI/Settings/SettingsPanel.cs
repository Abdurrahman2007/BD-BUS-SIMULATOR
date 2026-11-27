using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.SaveSystem;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.Settings
{
    public class SettingsPanel : UIPanel
    {
        [Header("Graphics")]
        [SerializeField] private Button cycleQualityButton;
        [SerializeField] private Text qualityLabelText;
        [SerializeField] private Button cycleFpsButton;
        [SerializeField] private Text fpsLabelText;
        [SerializeField] private Toggle shadowsToggle;
        [SerializeField] private Toggle fullscreenToggle;
        [SerializeField] private Button cycleResolutionButton;
        [SerializeField] private Text resolutionLabelText;

        [Header("Audio")]
        [SerializeField] private Slider masterVolumeSlider;
        [SerializeField] private Slider musicVolumeSlider;
        [SerializeField] private Slider sfxVolumeSlider;

        [Header("Controls")]
        [SerializeField] private Button cycleControlButton;
        [SerializeField] private Text controlLabelText;
        [SerializeField] private Slider sensitivitySlider;
        [SerializeField] private Toggle autoGearToggle;

        [Header("Navigation")]
        [SerializeField] private Text feedbackText;
        [SerializeField] private Button applyAndSaveButton;
        [SerializeField] private Button backButton;

        private static readonly int[] FpsOptions = { 30, 60, 120 };

        public void BindUI(
            Button qualityBtn, Text qualityTxt,
            Button fpsBtn, Text fpsTxt,
            Toggle shadowsTgl, Toggle fullscreenTgl,
            Button resBtn, Text resTxt,
            Slider masterSld, Slider musicSld, Slider sfxSld,
            Button ctrlBtn, Text ctrlTxt,
            Slider sensSld, Toggle autoGearTgl,
            Text feedbackTxt, Button saveBtn, Button backBtn)
        {
            cycleQualityButton = qualityBtn;
            qualityLabelText = qualityTxt;
            cycleFpsButton = fpsBtn;
            fpsLabelText = fpsTxt;
            shadowsToggle = shadowsTgl;
            fullscreenToggle = fullscreenTgl;
            cycleResolutionButton = resBtn;
            resolutionLabelText = resTxt;
            masterVolumeSlider = masterSld;
            musicVolumeSlider = musicSld;
            sfxVolumeSlider = sfxSld;
            cycleControlButton = ctrlBtn;
            controlLabelText = ctrlTxt;
            sensitivitySlider = sensSld;
            autoGearToggle = autoGearTgl;
            feedbackText = feedbackTxt;
            applyAndSaveButton = saveBtn;
            backButton = backBtn;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            if (cycleQualityButton != null)
            {
                cycleQualityButton.onClick.RemoveAllListeners();
                cycleQualityButton.onClick.AddListener(CycleQuality);
            }
            if (cycleFpsButton != null)
            {
                cycleFpsButton.onClick.RemoveAllListeners();
                cycleFpsButton.onClick.AddListener(CycleFps);
            }
            if (cycleResolutionButton != null)
            {
                cycleResolutionButton.onClick.RemoveAllListeners();
                cycleResolutionButton.onClick.AddListener(CycleResolution);
            }
            if (cycleControlButton != null)
            {
                cycleControlButton.onClick.RemoveAllListeners();
                cycleControlButton.onClick.AddListener(CycleControlScheme);
            }
            if (applyAndSaveButton != null)
            {
                applyAndSaveButton.onClick.RemoveAllListeners();
                applyAndSaveButton.onClick.AddListener(ApplyAndSave);
            }
            if (backButton != null)
            {
                backButton.onClick.RemoveAllListeners();
                backButton.onClick.AddListener(() => UINavigationManager.Instance.GoBack());
            }
        }

        protected override void OnShow()
        {
            LoadFromSave();
        }

        private void LoadFromSave()
        {
            if (SaveManager.Instance == null || SaveManager.Instance.Data == null) return;
            var s = SaveManager.Instance.Data.settings;

            if (shadowsToggle != null) shadowsToggle.SetIsOnWithoutNotify(s.shadowsEnabled);
            if (fullscreenToggle != null) fullscreenToggle.SetIsOnWithoutNotify(s.fullscreen);
            if (masterVolumeSlider != null) masterVolumeSlider.SetValueWithoutNotify(s.masterVolume);
            if (musicVolumeSlider != null) musicVolumeSlider.SetValueWithoutNotify(s.musicVolume);
            if (sfxVolumeSlider != null) sfxVolumeSlider.SetValueWithoutNotify(s.sfxVolume);
            if (sensitivitySlider != null) sensitivitySlider.SetValueWithoutNotify(s.steeringSensitivity);
            if (autoGearToggle != null) autoGearToggle.SetIsOnWithoutNotify(s.autoTransmission);

            RefreshLabels();
            if (feedbackText != null) feedbackText.text = "";
        }

        private void RefreshLabels()
        {
            if (SaveManager.Instance == null) return;
            var s = SaveManager.Instance.Data.settings;

            if (qualityLabelText != null) qualityLabelText.text = $"Graphics: {s.graphicsPreset}";
            if (fpsLabelText != null) fpsLabelText.text = $"Target FPS: {s.targetFrameRate}";
            if (controlLabelText != null) controlLabelText.text = $"Controls: {s.controlScheme}";

            if (resolutionLabelText != null)
            {
                Resolution[] res = Screen.resolutions;
                if (res != null && res.Length > 0)
                {
                    int idx = Mathf.Clamp(s.resolutionIndex, 0, res.Length - 1);
                    resolutionLabelText.text = $"Resolution: {res[idx].width}x{res[idx].height}";
                }
                else
                {
                    resolutionLabelText.text = $"Resolution: {Screen.width}x{Screen.height}";
                }
            }
        }

        private void CycleQuality()
        {
            if (SaveManager.Instance == null) return;
            int next = ((int)SaveManager.Instance.Data.settings.graphicsPreset + 1) % 4;
            SaveManager.Instance.Data.settings.graphicsPreset = (GraphicsPreset)next;
            RefreshLabels();
            AudioManager.Instance?.PlayClick();
        }

        private void CycleFps()
        {
            if (SaveManager.Instance == null) return;
            int curr = SaveManager.Instance.Data.settings.targetFrameRate;
            int nextIdx = 0;
            for (int i = 0; i < FpsOptions.Length; i++)
            {
                if (FpsOptions[i] == curr) { nextIdx = (i + 1) % FpsOptions.Length; break; }
            }
            SaveManager.Instance.Data.settings.targetFrameRate = FpsOptions[nextIdx];
            RefreshLabels();
            AudioManager.Instance?.PlayClick();
        }

        private void CycleResolution()
        {
            if (SaveManager.Instance == null) return;
            Resolution[] res = Screen.resolutions;
            if (res == null || res.Length == 0) return;
            SaveManager.Instance.Data.settings.resolutionIndex = (SaveManager.Instance.Data.settings.resolutionIndex + 1) % res.Length;
            RefreshLabels();
            AudioManager.Instance?.PlayClick();
        }

        private void CycleControlScheme()
        {
            if (SaveManager.Instance == null) return;
            int next = ((int)SaveManager.Instance.Data.settings.controlScheme + 1) % 4;
            SaveManager.Instance.Data.settings.controlScheme = (ControlSchemeType)next;
            RefreshLabels();
            AudioManager.Instance?.PlayClick();
        }

        private void ApplyAndSave()
        {
            if (SaveManager.Instance == null) return;
            var s = SaveManager.Instance.Data.settings;

            if (shadowsToggle != null) s.shadowsEnabled = shadowsToggle.isOn;
            if (fullscreenToggle != null) s.fullscreen = fullscreenToggle.isOn;
            if (masterVolumeSlider != null) s.masterVolume = masterVolumeSlider.value;
            if (musicVolumeSlider != null) s.musicVolume = musicVolumeSlider.value;
            if (sfxVolumeSlider != null) s.sfxVolume = sfxVolumeSlider.value;
            if (sensitivitySlider != null) s.steeringSensitivity = sensitivitySlider.value;
            if (autoGearToggle != null) s.autoTransmission = autoGearToggle.isOn;

            SaveManager.Instance.Save();
            PlatformQualityManager.Instance?.ApplySettingsFromSave();
            AudioManager.Instance?.ApplySettingsFromSave();
            AudioManager.Instance?.PlayClick();

            if (feedbackText != null) feedbackText.text = "Settings applied & saved.";
        }
    }
}
