
from app.database.connection import get_connection
from app.models import Product, ProductUpdate


def map_product(row):
    return dict(row) if row else None


def get_all_products(business_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        "SELECT * FROM products WHERE business_id = ?",
        (business_id,)
    )

    rows = cursor.fetchall()
    conn.close()

    return [map_product(row) for row in rows]


def get_one_product(product_id: int, business_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT *
        FROM products
        WHERE id = ? AND business_id = ?
        """,
        (product_id, business_id)
    )

    row = cursor.fetchone()
    conn.close()

    return map_product(row)


def get_products_id(ids: list, business_id: int):
    if not ids:
        return []

    conn = get_connection()
    cursor = conn.cursor()

    placeholders = ",".join("?" for _ in ids)

    cursor.execute(
        f"""
        SELECT *
        FROM products
        WHERE id IN ({placeholders})
        AND business_id = ?
        """,
        (*ids, business_id)
    )

    rows = cursor.fetchall()
    conn.close()

    return [map_product(row) for row in rows]


def delete_product_r(product_id: int, business_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        DELETE FROM products
        WHERE id = ? AND business_id = ?
        """,
        (product_id, business_id)
    )

    deleted = cursor.rowcount
    conn.commit()
    conn.close()

    return deleted > 0


def new_product_r(product: Product, business_id: int):
    conn = get_connection()
    cursor = conn.cursor()

    product_dict = product.model_dump()

    # El cliente nunca decide a qué tienda pertenece el producto.
    product_dict.pop("business_id", None)
    product_dict.pop("id", None)

    product_dict["business_id"] = business_id

    columns = ", ".join(product_dict.keys())
    placeholders = ", ".join("?" for _ in product_dict)

    values = tuple(product_dict.values())

    cursor.execute(
        f"""
        INSERT INTO products ({columns})
        VALUES ({placeholders})
        """,
        values
    )

    new_id = cursor.lastrowid

    conn.commit()
    conn.close()

    return get_one_product(new_id, business_id)


def update_product_r(
    product_id: int,
    updated_product: ProductUpdate,
    business_id: int
):
    return _update_product(
        product_id,
        updated_product,
        business_id,
        partial=False
    )


def update_product_partial(
    product_id: int,
    updated_product: ProductUpdate,
    business_id: int
):
    return _update_product(
        product_id,
        updated_product,
        business_id,
        partial=True
    )


def _update_product(
    product_id: int,
    updated_product: ProductUpdate,
    business_id: int,
    partial: bool
):
    conn = get_connection()
    cursor = conn.cursor()

    cursor.execute(
        """
        SELECT id
        FROM products
        WHERE id = ? AND business_id = ?
        """,
        (product_id, business_id)
    )

    if cursor.fetchone() is None:
        conn.close()
        return None

    product_dict = updated_product.model_dump(
        exclude_unset=partial
    )

    # Evitar que el cliente cambie el propietario del producto.
    product_dict.pop("business_id", None)
    product_dict.pop("id", None)

    if not product_dict:
        conn.close()
        return get_one_product(product_id, business_id)

    columns = ", ".join(
        f"{column} = ?" for column in product_dict.keys()
    )

    values = tuple(product_dict.values())

    cursor.execute(
        f"""
        UPDATE products
        SET {columns}
        WHERE id = ? AND business_id = ?
        """,
        values + (product_id, business_id)
    )

    conn.commit()
    conn.close()

    return get_one_product(product_id, business_id)
