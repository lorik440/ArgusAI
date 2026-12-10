import os

from onvif import ONVIFCamera

# Camera configuration
CAMERA_IP = os.environ.get("CAMERA_IP", "127.0.0.1")
ONVIF_PORT = int(os.environ.get("CAMERA_ONVIF_PORT", "80"))
USERNAME = os.environ.get("CAMERA_USERNAME", "admin")
PASSWORD = os.environ.get("CAMERA_PASSWORD", "")


def find_stream():
    if not PASSWORD:
        raise RuntimeError("Set CAMERA_PASSWORD before connecting to the camera.")

    try:
        print("Connecting to Tiandy camera...")

        camera = ONVIFCamera(
            CAMERA_IP,
            ONVIF_PORT,
            USERNAME,
            PASSWORD
        )

        # Create media service
        media = camera.create_media_service()

        # Get available video profiles
        profiles = media.GetProfiles()

        print(f"\nFound {len(profiles)} video profiles:\n")

        for profile in profiles:
            print(f"Profile: {profile.Name}")

            # Request RTSP stream
            request = media.create_type("GetStreamUri")

            request.StreamSetup = {
                "Stream": "RTP-Unicast",
                "Transport": {
                    "Protocol": "RTSP"
                }
            }

            request.ProfileToken = profile.token

            response = media.GetStreamUri(request)

            print(f"RTSP URL: {response.Uri}\n")

    except Exception as error:
        print(f"\nConnection failed: {error}")


if __name__ == "__main__":
    find_stream()
