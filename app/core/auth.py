import os
import httpx
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.database.connection import get_connection


security = HTTPBearer(auto_error=False)


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    if credentials is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication required"
        )

    token = credentials.credentials

    supabase_url = os.getenv("SUPABASE_URL")
    supabase_key = os.getenv("SUPABASE_ANON_KEY")

    if not supabase_url or not supabase_key:
        raise HTTPException(
            status_code=500,
            detail="Supabase environment variables are missing"
        )

    try:
        response = httpx.get(
            f"{supabase_url}/auth/v1/user",
            headers={
                "apikey": supabase_key,
                "Authorization": f"Bearer {token}"
            },
            timeout=10
        )
    except httpx.RequestError:
        raise HTTPException(
            status_code=503,
            detail="Could not contact authentication service"
        )

    if response.status_code != 200:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session"
        )

    user = response.json()

    return user

def get_current_business(user: dict = Depends(get_current_user)):
    user_id = user["id"]

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT *
        FROM business_info
        WHERE owner_id = ?
        ORDER BY id
        LIMIT 1
        """,
        (user_id,)
    )

    business = cursor.fetchone()
    conn.close()

    if business is None:
        return None

    return business
def get_current_business_id(
    user: dict = Depends(get_current_user)
):
    user_id = user["id"]

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT id
        FROM business_info
        WHERE owner_id = ?
        ORDER BY id
        LIMIT 1
        """,
        (user_id,)
    )

    business = cursor.fetchone()
    conn.close()

    if business is None:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="No business is associated with this account"
        )
        return None

    return business["id"]
