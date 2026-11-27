using UnityEngine;
using UnityEngine.Rendering;
using UnityEngine.Rendering.Universal;
using BDBusSimulator.Data;
using BDBusSimulator.SaveSystem;

namespace BDBusSimulator.Core
{
    public class PlatformQualityManager : MonoBehaviour
    {
        public static PlatformQualityManager Instance { get; private set; }

        public bool IsMobilePlatform
        {
            get
            {
                #if UNITY_ANDROID || UNITY_IOS
                return true;
                #else
                return Application.isMobilePlatform;
                #endif
            }
        }

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            ConfigureOrientation();
        }

        private void Start()
        {
            ApplySettingsFromSave();
        }

        private void ConfigureOrientation()
        {
            if (IsMobilePlatform)
            {
                Screen.orientation = ScreenOrientation.LandscapeLeft;
                Screen.autorotateToLandscapeLeft = true;
                Screen.autorotateToLandscapeRight = true;
                Screen.autorotateToPortrait = false;
                Screen.autorotateToPortraitUpsideDown = false;
                Screen.sleepTimeout = SleepTimeout.NeverSleep;
            }
        }

        public void ApplySettingsFromSave()
        {
            if (SaveManager.Instance == null || SaveManager.Instance.Data == null) return;
            var s = SaveManager.Instance.Data.settings;

            // Quality level (clamped to available Unity QualitySettings levels)
            int maxLevel = Mathf.Max(0, QualitySettings.names.Length - 1);
            int targetLevel = Mathf.Clamp((int)s.graphicsPreset, 0, maxLevel);
            QualitySettings.SetQualityLevel(targetLevel, true);

            // Frame rate & VSync
            QualitySettings.vSyncCount = IsMobilePlatform ? 0 : (s.targetFrameRate <= 0 ? 1 : 0);
            Application.targetFrameRate = s.targetFrameRate > 0 ? s.targetFrameRate : 60;

            // Shadows
            QualitySettings.shadows = s.shadowsEnabled ? ShadowQuality.All : ShadowQuality.Disable;

            // URP Render Scale & Shadow Distance tuning
            var urpAsset = GraphicsSettings.currentRenderPipeline as UniversalRenderPipelineAsset;
            if (urpAsset != null)
            {
                float scale = s.renderScale;
                if (IsMobilePlatform)
                {
                    scale = Mathf.Clamp(scale, 0.7f, 1.0f);
                }
                urpAsset.renderScale = Mathf.Clamp(scale, 0.65f, 1.25f);
                urpAsset.shadowDistance = s.shadowsEnabled
                    ? (s.graphicsPreset == GraphicsPreset.Low ? 40f : s.graphicsPreset == GraphicsPreset.Medium ? 75f : 130f)
                    : 0f;
            }

            // PC resolution & fullscreen
            if (!IsMobilePlatform)
            {
                Resolution[] resolutions = Screen.resolutions;
                if (resolutions != null && resolutions.Length > 0)
                {
                    int idx = Mathf.Clamp(s.resolutionIndex, 0, resolutions.Length - 1);
                    Resolution res = resolutions[idx];
                    if (Screen.width != res.width || Screen.height != res.height || Screen.fullScreen != s.fullscreen)
                    {
                        Screen.SetResolution(res.width, res.height, s.fullscreen);
                    }
                }
            }
        }
    }
}
