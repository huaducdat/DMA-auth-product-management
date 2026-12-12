import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getProducts,
    createProduct,
    updateProduct,
    deleteProduct
} from "../services/productService";

import { logout } from "../services/authService";

const emptyForm = {
    name: "",
    price: "",
    quantity: "",
    category: "",
    description: ""
};

function Products() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [error, setError] = useState("");

    // Lấy danh sách sản phẩm
    const loadProducts = async () => {
        try {
            const data = await getProducts();
            setProducts(data);
        } catch {
            setError("Không thể tải danh sách sản phẩm.");
        }
    };

    useEffect(() => {
        loadProducts();
    }, []);

    // Xử lý thay đổi input
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value
        }));
    };

    // Thêm hoặc cập nhật sản phẩm
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const product = {
            ...form,
            price: Number(form.price),
            quantity: Number(form.quantity)
        };

        try {
            if (editingId !== null) {
                await updateProduct(editingId, product);
            } else {
                await createProduct(product);
            }

            setForm(emptyForm);
            setEditingId(null);

            await loadProducts();
        } catch {
            setError("Không thể lưu sản phẩm.");
        }
    };

    // Chọn sản phẩm cần sửa
    const handleEdit = (product) => {
        setEditingId(product.id);

        setForm({
            name: product.name,
            price: product.price,
            quantity: product.quantity,
            category: product.category || "",
            description: product.description || ""
        });
    };

    // Xóa sản phẩm
    const handleDelete = async (id) => {
        if (!window.confirm("Bạn có muốn xóa sản phẩm này?")) {
            return;
        }

        setError("");

        try {
            await deleteProduct(id);

            if (editingId === id) {
                handleCancel();
            }

            await loadProducts();
        } catch {
            setError("Không thể xóa sản phẩm.");
        }
    };

    // Hủy chỉnh sửa
    const handleCancel = () => {
        setEditingId(null);
        setForm(emptyForm);
    };

    // Đăng xuất
    const handleLogout = () => {
        logout();
        navigate("/login", { replace: true });
    };

    return (
        <div className="dashboard">
            <header className="navbar">
                <h2>Product Management</h2>

                <button onClick={handleLogout}>
                    Đăng xuất
                </button>
            </header>

            <main className="content">
                {error && (
                    <div className="error-message">
                        {error}
                    </div>
                )}

                <section className="panel">
                    <h2>
                        {editingId !== null
                            ? "Chỉnh sửa sản phẩm"
                            : "Thêm sản phẩm"}
                    </h2>

                    <form
                        className="product-form"
                        onSubmit={handleSubmit}
                    >
                        <input
                            name="name"
                            placeholder="Tên sản phẩm"
                            value={form.name}
                            onChange={handleChange}
                            minLength={3}
                            maxLength={255}
                            required
                        />

                        <input
                            name="price"
                            type="number"
                            placeholder="Giá sản phẩm"
                            value={form.price}
                            onChange={handleChange}
                            min="0"
                            step="0.01"
                            required
                        />

                        <input
                            name="quantity"
                            type="number"
                            placeholder="Số lượng"
                            value={form.quantity}
                            onChange={handleChange}
                            min="0"
                            step="1"
                            required
                        />

                        <input
                            name="category"
                            placeholder="Danh mục"
                            value={form.category}
                            onChange={handleChange}
                            maxLength={100}
                        />

                        <textarea
                            name="description"
                            placeholder="Mô tả sản phẩm"
                            value={form.description}
                            onChange={handleChange}
                            maxLength={1000}
                        />

                        <div className="form-actions">
                            <button type="submit">
                                {editingId !== null
                                    ? "Cập nhật"
                                    : "Thêm sản phẩm"}
                            </button>

                            {editingId !== null && (
                                <button
                                    type="button"
                                    className="secondary-button"
                                    onClick={handleCancel}
                                >
                                    Hủy
                                </button>
                            )}
                        </div>
                    </form>
                </section>

                <section className="panel">
                    <h2>Danh sách sản phẩm</h2>

                    <div className="table-wrapper">
                        <table>
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Tên sản phẩm</th>
                                    <th>Giá</th>
                                    <th>Số lượng</th>
                                    <th>Danh mục</th>
                                    <th>Mô tả</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {products.map((product) => (
                                    <tr key={product.id}>
                                        <td>{product.id}</td>
                                        <td>{product.name}</td>

                                        <td>
                                            {Number(product.price)
                                                .toLocaleString("vi-VN")} đ
                                        </td>

                                        <td>{product.quantity}</td>
                                        <td>{product.category}</td>
                                        <td>{product.description}</td>

                                        <td>
                                            <div className="table-actions">
                                                <button
                                                    className="edit-button"
                                                    onClick={() =>
                                                        handleEdit(product)
                                                    }
                                                >
                                                    Sửa
                                                </button>

                                                <button
                                                    className="delete-button"
                                                    onClick={() =>
                                                        handleDelete(product.id)
                                                    }
                                                >
                                                    Xóa
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}

                                {products.length === 0 && (
                                    <tr>
                                        <td colSpan="7">
                                            Chưa có sản phẩm nào.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>
        </div>
    );
}

export default Products;