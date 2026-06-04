#!/usr/bin/env python3
"""Verify GARUDA EDGE multi-camera pipeline management APIs."""
import asyncio
import os
import sys

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import httpx

BASE = os.getenv("INFERENCE_TEST_URL", "http://127.0.0.1:8000")


async def main():
    print("=== GARUDA EDGE Pipeline API Test ===\n")
    print(f"Inference URL: {BASE}\n")

    async with httpx.AsyncClient(timeout=15.0) as client:
        health = await client.get(f"{BASE}/health")
        print(f"1. Health: {health.status_code} — active={health.json().get('active_sessions')}")

        status = await client.get(f"{BASE}/pipeline/status")
        body = status.json()
        print(f"2. Status: {status.status_code} — sessions={body.get('active_sessions')}")

        listing = await client.get(f"{BASE}/pipeline/list")
        print(f"3. List: {listing.status_code} — count={listing.json().get('count')}")

        # Use testsrc RTSP substitute — OpenCV can open HLS or file; skip live start if no stream
        test_stream = os.getenv("PIPELINE_TEST_RTSP", "")
        if test_stream:
            start = await client.post(f"{BASE}/pipeline/start", json={
                "camera_id": "cam_test_pipeline",
                "rtsp_url": test_stream,
                "organization_id": "org_garuda_001",
                "branch_id": "branch_hq_001",
                "edge_node_id": "edge_node_001",
                "target_fps": 2.0,
            })
            print(f"4. Start: {start.status_code}")
            if start.status_code == 200:
                await asyncio.sleep(3)
                diag = await client.get(f"{BASE}/pipeline/diagnostics/cam_test_pipeline")
                print(f"5. Diagnostics: {diag.status_code} — state={diag.json().get('state')}")

                restart = await client.post(f"{BASE}/pipeline/restart", json={"camera_id": "cam_test_pipeline"})
                print(f"6. Restart: {restart.status_code}")

                stop = await client.post(f"{BASE}/pipeline/stop", json={"camera_id": "cam_test_pipeline"})
                print(f"7. Stop: {stop.status_code}")
        else:
            print("4–7. Skipped live start (set PIPELINE_TEST_RTSP to run full cycle)")

    print("\nPipeline API smoke test complete.")


if __name__ == "__main__":
    asyncio.run(main())
