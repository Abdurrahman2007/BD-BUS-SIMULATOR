using UnityEngine;
using BDBusSimulator.Data;

namespace BDBusSimulator.Showcase
{
    /// <summary>
    /// Builds a clean, realistic-proportioned 3D coach bus placeholder using URP Lit PBR materials
    /// so the Main Menu and Garage have a live animated 3D bus immediately before custom FBX models are imported.
    /// </summary>
    public class ProceduralBusPreview : MonoBehaviour
    {
        private Renderer[] bodyRenderers;
        private Renderer[] accentRenderers;
        private GameObject ledBoardObject;
        private Transform[] wheelTransforms;

        private Material bodyMat;
        private Material accentMat;
        private Material glassMat;
        private Material tireMat;
        private Material chromeMat;
        private Material headlightMat;
        private Material taillightMat;

        private float wheelSpinSpeed = 0f;

        public void BuildVisual(BusDataSO busData, Color bodyColor, Color accentColor, bool ledEnabled)
        {
            ClearChildren();

            float length = busData != null ? Mathf.Clamp(busData.busLengthMeters, 9f, 14f) * 0.55f : 6.6f;
            float height = busData != null ? (busData.isDoubleDecker ? 2.65f : 2.05f) : 2.05f;
            float width = 1.65f;

            CreateMaterials(bodyColor, accentColor);

            // Lower Chassis
            var chassis = CreatePart("Chassis", PrimitiveType.Cube, new Vector3(0f, 0.55f, 0f), new Vector3(width, 0.35f, length), tireMat);

            // Main Body
            var mainBody = CreatePart("MainBody", PrimitiveType.Cube, new Vector3(0f, 0.65f + height * 0.5f, 0f), new Vector3(width, height, length), bodyMat);

            // Roof AC Pod (if AC bus)
            if (busData == null || busData.hasAC)
            {
                CreatePart("ACUnit", PrimitiveType.Cube, new Vector3(0f, 0.72f + height, 0.2f), new Vector3(width * 0.62f, 0.22f, length * 0.42f), chromeMat);
            }

            // Accent Stripes (Left & Right)
            var leftStripe = CreatePart("AccentLeft", PrimitiveType.Cube, new Vector3(-width * 0.505f, 1.05f, 0f), new Vector3(0.03f, 0.24f, length * 0.96f), accentMat);
            var rightStripe = CreatePart("AccentRight", PrimitiveType.Cube, new Vector3(width * 0.505f, 1.05f, 0f), new Vector3(0.03f, 0.24f, length * 0.96f), accentMat);
            var frontStripe = CreatePart("AccentFront", PrimitiveType.Cube, new Vector3(0f, 1.05f, length * 0.505f), new Vector3(width * 0.96f, 0.22f, 0.03f), accentMat);

            // Windshield & Side Windows (reflective dark glass)
            CreatePart("Windshield", PrimitiveType.Cube, new Vector3(0f, 0.7f + height * 0.62f, length * 0.505f), new Vector3(width * 0.88f, height * 0.45f, 0.04f), glassMat);
            CreatePart("SideGlassLeft", PrimitiveType.Cube, new Vector3(-width * 0.505f, 0.7f + height * 0.64f, -0.1f), new Vector3(0.03f, height * 0.38f, length * 0.82f), glassMat);
            CreatePart("SideGlassRight", PrimitiveType.Cube, new Vector3(width * 0.505f, 0.7f + height * 0.64f, -0.1f), new Vector3(0.03f, height * 0.38f, length * 0.82f), glassMat);

            // Upper Deck Windows for Double Decker
            if (busData != null && busData.isDoubleDecker)
            {
                CreatePart("UpperGlassFront", PrimitiveType.Cube, new Vector3(0f, 0.7f + height * 0.84f, length * 0.506f), new Vector3(width * 0.86f, 0.42f, 0.04f), glassMat);
            }

            // LED Route Nameplate
            ledBoardObject = CreatePart("LEDNameplate", PrimitiveType.Cube, new Vector3(0f, 0.7f + height * 0.86f, length * 0.512f), new Vector3(width * 0.65f, 0.14f, 0.03f), headlightMat);
            ledBoardObject.SetActive(ledEnabled);

            // Headlights & Taillights
            CreatePart("HeadlightL", PrimitiveType.Cube, new Vector3(-width * 0.36f, 0.82f, length * 0.508f), new Vector3(0.28f, 0.14f, 0.04f), headlightMat);
            CreatePart("HeadlightR", PrimitiveType.Cube, new Vector3(width * 0.36f, 0.82f, length * 0.508f), new Vector3(0.28f, 0.14f, 0.04f), headlightMat);
            CreatePart("TaillightL", PrimitiveType.Cube, new Vector3(-width * 0.38f, 0.90f, -length * 0.508f), new Vector3(0.22f, 0.24f, 0.04f), taillightMat);
            CreatePart("TaillightR", PrimitiveType.Cube, new Vector3(width * 0.38f, 0.90f, -length * 0.508f), new Vector3(0.22f, 0.24f, 0.04f), taillightMat);

            // Front Grille & Side Mirrors
            CreatePart("FrontGrille", PrimitiveType.Cube, new Vector3(0f, 0.82f, length * 0.507f), new Vector3(width * 0.42f, 0.18f, 0.03f), chromeMat);
            CreatePart("MirrorArmL", PrimitiveType.Cube, new Vector3(-width * 0.58f, 1.55f, length * 0.46f), new Vector3(0.18f, 0.05f, 0.18f), tireMat);
            CreatePart("MirrorL", PrimitiveType.Cube, new Vector3(-width * 0.65f, 1.45f, length * 0.52f), new Vector3(0.06f, 0.26f, 0.12f), chromeMat);
            CreatePart("MirrorArmR", PrimitiveType.Cube, new Vector3(width * 0.58f, 1.55f, length * 0.46f), new Vector3(0.18f, 0.05f, 0.18f), tireMat);
            CreatePart("MirrorR", PrimitiveType.Cube, new Vector3(width * 0.65f, 1.45f, length * 0.52f), new Vector3(0.06f, 0.26f, 0.12f), chromeMat);

            // Wheels (Front & Rear Axles)
            float wheelZFront = length * 0.31f;
            float wheelZRear = -length * 0.29f;
            wheelTransforms = new Transform[4];
            wheelTransforms[0] = CreateWheel("WheelFL", new Vector3(-width * 0.50f, 0.42f, wheelZFront));
            wheelTransforms[1] = CreateWheel("WheelFR", new Vector3(width * 0.50f, 0.42f, wheelZFront));
            wheelTransforms[2] = CreateWheel("WheelRL", new Vector3(-width * 0.50f, 0.42f, wheelZRear));
            wheelTransforms[3] = CreateWheel("WheelRR", new Vector3(width * 0.50f, 0.42f, wheelZRear));

            bodyRenderers = new[] { mainBody.GetComponent<Renderer>() };
            accentRenderers = new[]
            {
                leftStripe.GetComponent<Renderer>(),
                rightStripe.GetComponent<Renderer>(),
                frontStripe.GetComponent<Renderer>()
            };
        }

        public void ApplyColors(Color bodyColor, Color accentColor, bool ledEnabled)
        {
            if (bodyMat != null) bodyMat.color = bodyColor;
            if (accentMat != null) accentMat.color = accentColor;
            if (ledBoardObject != null) ledBoardObject.SetActive(ledEnabled);
        }

        private void Update()
        {
            if (wheelTransforms == null || wheelSpinSpeed <= 0.01f) return;
            for (int i = 0; i < wheelTransforms.Length; i++)
            {
                if (wheelTransforms[i] != null)
                {
                    wheelTransforms[i].Rotate(Vector3.right, wheelSpinSpeed * Time.deltaTime, Space.Self);
                }
            }
        }

        private Transform CreateWheel(string name, Vector3 pos)
        {
            var pivot = new GameObject(name).transform;
            pivot.SetParent(transform, false);
            pivot.localPosition = pos;

            var tire = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            tire.name = "Tire";
            tire.transform.SetParent(pivot, false);
            tire.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            tire.transform.localScale = new Vector3(0.84f, 0.16f, 0.84f);
            tire.GetComponent<Renderer>().sharedMaterial = tireMat;
            Destroy(tire.GetComponent<Collider>());

            var rim = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
            rim.name = "Rim";
            rim.transform.SetParent(pivot, false);
            rim.transform.localRotation = Quaternion.Euler(0f, 0f, 90f);
            rim.transform.localScale = new Vector3(0.48f, 0.17f, 0.48f);
            rim.GetComponent<Renderer>().sharedMaterial = chromeMat;
            Destroy(rim.GetComponent<Collider>());

            return pivot;
        }

        private GameObject CreatePart(string name, PrimitiveType type, Vector3 pos, Vector3 scale, Material mat)
        {
            var go = GameObject.CreatePrimitive(type);
            go.name = name;
            go.transform.SetParent(transform, false);
            go.transform.localPosition = pos;
            go.transform.localScale = scale;
            go.GetComponent<Renderer>().sharedMaterial = mat;
            Destroy(go.GetComponent<Collider>());
            return go;
        }

        private void CreateMaterials(Color bodyColor, Color accentColor)
        {
            Shader urpLit = Shader.Find("Universal Render Pipeline/Lit");
            if (urpLit == null) urpLit = Shader.Find("Standard");

            bodyMat = MakeMat(urpLit, bodyColor, 0.35f, 0.82f);
            accentMat = MakeMat(urpLit, accentColor, 0.25f, 0.78f);
            glassMat = MakeMat(urpLit, new Color(0.06f, 0.09f, 0.13f, 1f), 0.15f, 0.95f);
            tireMat = MakeMat(urpLit, new Color(0.10f, 0.10f, 0.11f, 1f), 0.05f, 0.25f);
            chromeMat = MakeMat(urpLit, new Color(0.82f, 0.85f, 0.88f, 1f), 0.88f, 0.90f);
            headlightMat = MakeEmissiveMat(urpLit, new Color(1f, 0.95f, 0.80f, 1f), 2.2f);
            taillightMat = MakeEmissiveMat(urpLit, new Color(0.95f, 0.12f, 0.10f, 1f), 1.8f);
        }

        private Material MakeMat(Shader shader, Color color, float metallic, float smoothness)
        {
            var m = new Material(shader);
            m.color = color;
            if (m.HasProperty("_BaseColor")) m.SetColor("_BaseColor", color);
            if (m.HasProperty("_Metallic")) m.SetFloat("_Metallic", metallic);
            if (m.HasProperty("_Smoothness")) m.SetFloat("_Smoothness", smoothness);
            return m;
        }

        private Material MakeEmissiveMat(Shader shader, Color color, float intensity)
        {
            var m = MakeMat(shader, color, 0.1f, 0.9f);
            m.EnableKeyword("_EMISSION");
            if (m.HasProperty("_EmissionColor")) m.SetColor("_EmissionColor", color * intensity);
            return m;
        }

        private void ClearChildren()
        {
            for (int i = transform.childCount - 1; i >= 0; i--)
            {
                Destroy(transform.GetChild(i).gameObject);
            }
        }
    }
}
