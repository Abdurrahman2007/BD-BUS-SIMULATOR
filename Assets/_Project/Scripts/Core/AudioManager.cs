using UnityEngine;
using BDBusSimulator.SaveSystem;

namespace BDBusSimulator.Core
{
    public class AudioManager : MonoBehaviour
    {
        public static AudioManager Instance { get; private set; }

        [Header("Audio Sources")]
        [SerializeField] private AudioSource musicSource;
        [SerializeField] private AudioSource sfxSource;

        [Header("Optional Clips")]
        [SerializeField] private AudioClip menuMusicClip;
        [SerializeField] private AudioClip buttonClickClip;
        [SerializeField] private AudioClip purchaseClip;
        [SerializeField] private AudioClip errorClip;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);

            EnsureAudioSources();
        }

        private void Start()
        {
            ApplySettingsFromSave();
            if (musicSource != null && menuMusicClip != null && !musicSource.isPlaying)
            {
                musicSource.clip = menuMusicClip;
                musicSource.loop = true;
                musicSource.Play();
            }
        }

        private void EnsureAudioSources()
        {
            if (musicSource == null)
            {
                musicSource = gameObject.AddComponent<AudioSource>();
                musicSource.playOnAwake = false;
                musicSource.loop = true;
            }
            if (sfxSource == null)
            {
                sfxSource = gameObject.AddComponent<AudioSource>();
                sfxSource.playOnAwake = false;
                sfxSource.loop = false;
            }
        }

        public void ApplySettingsFromSave()
        {
            if (SaveManager.Instance == null || SaveManager.Instance.Data == null) return;
            var s = SaveManager.Instance.Data.settings;
            AudioListener.volume = Mathf.Clamp01(s.masterVolume);
            if (musicSource != null) musicSource.volume = Mathf.Clamp01(s.musicVolume);
            if (sfxSource != null) sfxSource.volume = Mathf.Clamp01(s.sfxVolume);
        }

        public void PlayClick()
        {
            if (sfxSource != null && buttonClickClip != null)
            {
                sfxSource.PlayOneShot(buttonClickClip);
            }
        }

        public void PlayPurchase()
        {
            if (sfxSource != null && purchaseClip != null)
            {
                sfxSource.PlayOneShot(purchaseClip);
            }
        }

        public void PlayError()
        {
            if (sfxSource != null && errorClip != null)
            {
                sfxSource.PlayOneShot(errorClip);
            }
        }
    }
}
