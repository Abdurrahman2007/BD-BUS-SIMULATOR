using System.Collections.Generic;
using UnityEngine;
using BDBusSimulator.Core;
using BDBusSimulator.Data;
using BDBusSimulator.Showcase;

namespace BDBusSimulator.UI.Core
{
    public class UINavigationManager : MonoBehaviour
    {
        public static UINavigationManager Instance { get; private set; }

        [SerializeField] private List<UIPanel> panels = new List<UIPanel>();
        [SerializeField] private MenuPanelId initialPanel = MenuPanelId.MainMenu;

        private readonly Dictionary<MenuPanelId, UIPanel> panelMap = new Dictionary<MenuPanelId, UIPanel>();
        private readonly Stack<MenuPanelId> historyStack = new Stack<MenuPanelId>();
        private MenuPanelId currentPanel = MenuPanelId.None;

        private void Awake()
        {
            Instance = this;
            RebuildPanelMap();
        }

        private void Start()
        {
            OpenPanel(initialPanel, clearHistory: true);
        }

        private void Update()
        {
            if (Input.GetKeyDown(KeyCode.Escape))
            {
                if (historyStack.Count > 0)
                {
                    GoBack();
                }
            }
        }

        public void RegisterPanels(List<UIPanel> panelList)
        {
            panels = panelList;
            RebuildPanelMap();
        }

        private void RebuildPanelMap()
        {
            panelMap.Clear();
            if (panels == null) return;
            for (int i = 0; i < panels.Count; i++)
            {
                if (panels[i] != null && !panelMap.ContainsKey(panels[i].PanelId))
                {
                    panelMap.Add(panels[i].PanelId, panels[i]);
                    panels[i].Hide();
                }
            }
        }

        public void OpenPanel(MenuPanelId targetId, bool clearHistory = false)
        {
            if (!panelMap.ContainsKey(targetId))
            {
                Debug.LogWarning($"[UINavigationManager] Panel {targetId} is not registered.");
                return;
            }

            if (clearHistory)
            {
                historyStack.Clear();
            }
            else if (currentPanel != MenuPanelId.None && currentPanel != targetId)
            {
                historyStack.Push(currentPanel);
            }

            if (currentPanel != MenuPanelId.None && panelMap.TryGetValue(currentPanel, out var prev))
            {
                prev.Hide();
            }

            currentPanel = targetId;
            panelMap[targetId].Show();

            if (BusShowcaseController.Instance != null)
            {
                BusShowcaseController.Instance.SetCameraPreset(targetId);
            }

            if (AudioManager.Instance != null)
            {
                AudioManager.Instance.PlayClick();
            }
        }

        public void GoBack()
        {
            if (historyStack.Count == 0)
            {
                if (currentPanel != MenuPanelId.MainMenu)
                {
                    OpenPanel(MenuPanelId.MainMenu, clearHistory: true);
                }
                return;
            }

            MenuPanelId prevId = historyStack.Pop();
            if (currentPanel != MenuPanelId.None && panelMap.TryGetValue(currentPanel, out var curr))
            {
                curr.Hide();
            }

            currentPanel = prevId;
            if (panelMap.TryGetValue(prevId, out var target))
            {
                target.Show();
            }

            if (BusShowcaseController.Instance != null)
            {
                BusShowcaseController.Instance.SetCameraPreset(prevId);
            }

            if (AudioManager.Instance != null)
            {
                AudioManager.Instance.PlayClick();
            }
        }
    }
}
