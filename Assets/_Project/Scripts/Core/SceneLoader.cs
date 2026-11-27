using System;
using System.Collections;
using UnityEngine;
using UnityEngine.SceneManagement;
using BDBusSimulator.UI.Loading;

namespace BDBusSimulator.Core
{
    public class SceneLoader : MonoBehaviour
    {
        public static SceneLoader Instance { get; private set; }

        public bool IsLoading { get; private set; }
        public event Action<float, string> OnProgressChanged;

        private LoadingScreenController loadingOverlay;

        private void Awake()
        {
            if (Instance != null && Instance != this)
            {
                Destroy(gameObject);
                return;
            }
            Instance = this;
            DontDestroyOnLoad(gameObject);
        }

        public void RegisterLoadingOverlay(LoadingScreenController overlay)
        {
            loadingOverlay = overlay;
        }

        public void LoadScene(string sceneName, string statusLabel = "Loading Bangladesh Environment...")
        {
            if (IsLoading) return;
            StartCoroutine(LoadSceneRoutine(sceneName, statusLabel));
        }

        private IEnumerator LoadSceneRoutine(string sceneName, string statusLabel)
        {
            IsLoading = true;
            Time.timeScale = 1f;

            if (loadingOverlay != null)
            {
                loadingOverlay.Show(statusLabel);
            }

            yield return null;

            AsyncOperation op = SceneManager.LoadSceneAsync(sceneName);
            if (op == null)
            {
                Debug.LogError($"[SceneLoader] Scene '{sceneName}' could not be loaded. Check Build Settings.");
                IsLoading = false;
                if (loadingOverlay != null) loadingOverlay.Hide();
                yield break;
            }

            op.allowSceneActivation = false;
            float displayedProgress = 0f;

            while (!op.isDone)
            {
                float targetProgress = Mathf.Clamp01(op.progress / 0.9f);
                displayedProgress = Mathf.MoveTowards(displayedProgress, targetProgress, Time.unscaledDeltaTime * 1.4f);

                OnProgressChanged?.Invoke(displayedProgress, statusLabel);
                if (loadingOverlay != null)
                {
                    loadingOverlay.SetProgress(displayedProgress, statusLabel);
                }

                if (op.progress >= 0.9f && displayedProgress >= 0.99f)
                {
                    if (loadingOverlay != null) loadingOverlay.SetProgress(1f, "Ready!");
                    yield return new WaitForSecondsRealtime(0.2f);
                    op.allowSceneActivation = true;
                }

                yield return null;
            }

            yield return null;
            if (loadingOverlay != null)
            {
                loadingOverlay.Hide();
            }
            IsLoading = false;
        }
    }
}
