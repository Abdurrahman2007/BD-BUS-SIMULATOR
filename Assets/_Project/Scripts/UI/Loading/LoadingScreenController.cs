using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;

namespace BDBusSimulator.UI.Loading
{
    public class LoadingScreenController : MonoBehaviour
    {
        [SerializeField] private GameObject rootPanel;
        [SerializeField] private Slider progressSlider;
        [SerializeField] private Text statusText;
        [SerializeField] private Text percentText;
        [SerializeField] private Text tipText;

        private static readonly string[] BangladeshTips =
        {
            "Tip: Use low beams in heavy monsoon rain across Dhaka-Sylhet highways.",
            "Tip: Slow down before Padma Bridge toll plazas to keep passenger comfort high.",
            "Tip: Upgrade brakes in the Garage before driving hilly Chittagong routes.",
            "Tip: Press ESC on PC or tap Pause on Android anytime to adjust graphics and controls."
        };

        private void Awake()
        {
            DontDestroyOnLoad(gameObject);
            if (rootPanel != null) rootPanel.SetActive(false);
        }

        private void Start()
        {
            if (SceneLoader.Instance != null)
            {
                SceneLoader.Instance.RegisterLoadingOverlay(this);
            }
        }

        public void BindUI(GameObject root, Slider slider, Text status, Text percent, Text tip)
        {
            rootPanel = root;
            progressSlider = slider;
            statusText = status;
            percentText = percent;
            tipText = tip;
            if (rootPanel != null) rootPanel.SetActive(false);
        }

        public void Show(string status)
        {
            if (rootPanel != null) rootPanel.SetActive(true);
            if (tipText != null)
            {
                tipText.text = BangladeshTips[Random.Range(0, BangladeshTips.Length)];
            }
            SetProgress(0f, status);
        }

        public void SetProgress(float normalized, string status)
        {
            float clamped = Mathf.Clamp01(normalized);
            if (progressSlider != null) progressSlider.value = clamped;
            if (percentText != null) percentText.text = $"{Mathf.RoundToInt(clamped * 100f)}%";
            if (statusText != null && !string.IsNullOrEmpty(status)) statusText.text = status;
        }

        public void Hide()
        {
            if (rootPanel != null) rootPanel.SetActive(false);
        }
    }
}
