using UnityEngine;
using BDBusSimulator.SaveSystem;

namespace BDBusSimulator.Core
{
    public class AppBootstrap : MonoBehaviour
    {
        private void Awake()
        {
            EnsureService<SaveManager>("_SaveManager");
            EnsureService<AudioManager>("_AudioManager");
            EnsureService<PlatformQualityManager>("_PlatformQualityManager");
            EnsureService<SceneLoader>("_SceneLoader");
            EnsureService<GameStateManager>("_GameStateManager");
        }

        private void EnsureService<T>(string goName) where T : Component
        {
            if (FindObjectOfType<T>() == null)
            {
                var go = new GameObject(goName);
                go.AddComponent<T>();
            }
        }
    }
}
