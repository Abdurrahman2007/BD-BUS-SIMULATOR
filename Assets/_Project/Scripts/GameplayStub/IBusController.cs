namespace BDBusSimulator.GameplayStub
{
    /// <summary>
    /// Modular contract for Stage 2 3D Bus Driving Gameplay.
    /// Every bus type (Intercity, Local, Double-Decker, AC, Non-AC) will implement this interface.
    /// </summary>
    public interface IBusController
    {
        bool IsEngineRunning { get; }
        int CurrentGear { get; }
        float SpeedKmh { get; }
        float CurrentRpm { get; }
        float FuelNormalized { get; }
        bool HeadlightsOn { get; }
        bool WipersOn { get; }
        bool DoorsOpen { get; }

        void ToggleEngine();
        void ShiftGear(int gearDelta);
        void SetSteering(float value);
        void SetAccelerator(float value);
        void SetBrake(float value);
        void SetClutch(float value);
        void TriggerHorn(bool active);
        void ToggleHeadlights();
        void SetIndicators(int direction); // -1 left, 0 off, 1 right
        void ToggleWipers();
        void ToggleDoors();
    }
}
