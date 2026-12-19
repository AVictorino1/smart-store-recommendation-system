
from app.database.connection import get_connection
from app.models import Business

ALLOWED_FIELDS = {
    "business_name",
    "business_type",
    "payment_methods",
    "shipping_info",
    "return_policy",
    "schedule",
    "contact",
    "welcome_message",
    "trigger_fields",
    "regenerated_fields"
}


def map_business(row):
    return dict(row) if row else None


def get_business_info(business_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM business_info WHERE id = ?",
        (business_id,)
    )

    row = cursor.fetchone()
    conn.close()

    return map_business(row)


def get_business_schema(business_id: int):
    business = get_business_info(business_id)

    if business is None:
        return None

    return {
        "trigger_fields": business["trigger_fields"],
        "regenerated_fields": business["regenerated_fields"]
    }

def new_business(business: Business):
    conn = get_connection()
    cursor = conn.cursor()

    business_dict = business
    if (type(business_dict) != dict):
        business_dict = business.model_dump()
    else:
        business_dict = business


    business_dict.pop("id", None)

    columns = ", ".join(business_dict.keys())
    placeholders = ", ".join("?" for _ in business_dict)

    values = tuple(business_dict.values())

    cursor.execute(
        f"""
        INSERT INTO business_info ({columns})
        VALUES ({placeholders})
        """,
        values
    )

    new_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return get_business_info(new_id)

def update_business_info(
    business_id: int,
    field: str,
    value: str
):
    if field not in ALLOWED_FIELDS:
        raise ValueError("Invalid business field")

    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        f"""
        UPDATE business_info
        SET {field} = ?
        WHERE id = ?
        """,
        (value, business_id)
    )

    updated = cursor.rowcount > 0

    conn.commit()
    conn.close()

    return updated
