using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.SaveSystem;

namespace BDBusSimulator.UI.Core
{
    public class CurrencyDisplayHUD : MonoBehaviour
    {
        [SerializeField] private Text currencyText;
        [SerializeField] private Text driverBadgeText;

        public void BindUI(Text currencyLabel, Text driverLabel)
        {
            currencyText = currencyLabel;
            driverBadgeText = driverLabel;
            Refresh();
        }

        private void OnEnable()
        {
            if (SaveManager.Instance != null)
            {
                SaveManager.Instance.OnDataChanged += Refresh;
            }
            Refresh();
        }

        private void OnDisable()
        {
            if (SaveManager.Instance != null)
            {
                SaveManager.Instance.OnDataChanged -= Refresh;
            }
        }

        public void Refresh()
        {
            if (SaveManager.Instance == null || SaveManager.Instance.Data == null) return;
            var d = SaveManager.Instance.Data;
            if (currencyText != null)
            {
                currencyText.text = $"BDT {d.currencyBDT:N0}";
            }
            if (driverBadgeText != null)
            {
                driverBadgeText.text = $"{d.profile.driverName}  |  LVL {d.profile.level}";
            }
        }
    }
}
