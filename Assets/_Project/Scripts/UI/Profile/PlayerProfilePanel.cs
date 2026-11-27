using UnityEngine;
using UnityEngine.UI;
using BDBusSimulator.Core;
using BDBusSimulator.SaveSystem;
using BDBusSimulator.UI.Core;

namespace BDBusSimulator.UI.Profile
{
    public class PlayerProfilePanel : UIPanel
    {
        [SerializeField] private InputField driverNameInput;
        [SerializeField] private InputField companyNameInput;
        [SerializeField] private Text statsText;
        [SerializeField] private Text feedbackText;
        [SerializeField] private Button saveProfileButton;
        [SerializeField] private Button resetSaveButton;
        [SerializeField] private Button backButton;

        public void BindUI(InputField driverInput, InputField companyInput, Text stats, Text feedback,
            Button saveBtn, Button resetBtn, Button backBtn)
        {
            driverNameInput = driverInput;
            companyNameInput = companyInput;
            statsText = stats;
            feedbackText = feedback;
            saveProfileButton = saveBtn;
            resetSaveButton = resetBtn;
            backButton = backBtn;
            WireEvents();
        }

        private void Start()
        {
            WireEvents();
        }

        private void WireEvents()
        {
            if (saveProfileButton != null)
            {
                saveProfileButton.onClick.RemoveAllListeners();
                saveProfileButton.onClick.AddListener(OnSaveProfile);
            }
            if (resetSaveButton != null)
            {
                resetSaveButton.onClick.RemoveAllListeners();
                resetSaveButton.onClick.AddListener(OnResetProgress);
            }
            if (backButton != null)
            {
                backButton.onClick.RemoveAllListeners();
                backButton.onClick.AddListener(() => UINavigationManager.Instance.GoBack());
            }
        }

        protected override void OnShow()
        {
            RefreshUI();
        }

        private void RefreshUI()
        {
            if (SaveManager.Instance == null || SaveManager.Instance.Data == null) return;
            var d = SaveManager.Instance.Data;
            if (driverNameInput != null) driverNameInput.text = d.profile.driverName;
            if (companyNameInput != null) companyNameInput.text = d.profile.companyName;
            if (statsText != null)
            {
                statsText.text =
                    $"Driver Level: {d.profile.level}  (XP: {d.profile.experienceXP})\n" +
                    $"Balance: BDT {d.currencyBDT:N0}\n" +
                    $"Owned Coaches: {d.ownedBusIds.Count}\n" +
                    $"Completed Trips: {d.profile.completedTrips}\n" +
                    $"Total Distance: {d.profile.totalDistanceKm:0.0} km\n" +
                    $"Passengers Carried: {d.profile.passengersCarried}";
            }
            if (feedbackText != null) feedbackText.text = "";
        }

        private void OnSaveProfile()
        {
            if (SaveManager.Instance == null) return;
            string driver = driverNameInput != null && !string.IsNullOrWhiteSpace(driverNameInput.text)
                ? driverNameInput.text.Trim()
                : "Captain BD";
            string company = companyNameInput != null && !string.IsNullOrWhiteSpace(companyNameInput.text)
                ? companyNameInput.text.Trim()
                : "Bengal Express Lines";

            SaveManager.Instance.Data.profile.driverName = driver;
            SaveManager.Instance.Data.profile.companyName = company;
            SaveManager.Instance.Save();
            AudioManager.Instance?.PlayClick();
            if (feedbackText != null) feedbackText.text = "Profile saved locally.";
            RefreshUI();
        }

        private void OnResetProgress()
        {
            if (SaveManager.Instance == null) return;
            SaveManager.Instance.ResetProgress();
            AudioManager.Instance?.PlayClick();
            RefreshUI();
            if (feedbackText != null) feedbackText.text = "Save data reset to factory defaults.";
        }
    }
}
