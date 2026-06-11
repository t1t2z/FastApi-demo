import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import "./App.css";

const api = axios.create({
	baseURL: process.env.REACT_APP_API_URL || ""
});

const emptyForm = {
	id: "",
	name: "",
	price: "",
	description: ""
};

function App() {
	const [products, setProducts] = useState([]);
	const [search, setSearch] = useState("");
	const [form, setForm] = useState(emptyForm);
	const [editingId, setEditingId] = useState(null);
	const [loading, setLoading] = useState(true);
	const [message, setMessage] = useState({ type: "idle", text: "" });

	const filteredProducts = useMemo(() => {
		const keyword = search.trim().toLowerCase();
		if (!keyword) {
			return products;
		}

		return products.filter((product) => {
			return (
				String(product.id).includes(keyword) ||
				String(product.name || "").toLowerCase().includes(keyword) ||
				String(product.description || "").toLowerCase().includes(keyword)
			);
		});
	}, [products, search]);

	const refreshProducts = async () => {
		const response = await api.get("/products");
		setProducts(response.data);
	};

	useEffect(() => {
		const loadProducts = async () => {
			try {
				await refreshProducts();
			} catch (error) {
				setMessage({
					type: "error",
					text: "Failed to load products from backend."
				});
			} finally {
				setLoading(false);
			}
		};

		loadProducts();
	}, []);

	const resetForm = () => {
		setEditingId(null);
		setForm(emptyForm);
	};

	const handleChange = (event) => {
		const { name, value } = event.target;
		setForm((current) => ({ ...current, [name]: value }));
	};

	const handleSubmit = async (event) => {
		event.preventDefault();

		const id = Number(form.id);
		const price = Number(form.price);

		if (!Number.isInteger(id) || id <= 0 || !form.name.trim() || Number.isNaN(price)) {
			setMessage({
				type: "error",
				text: "Please enter a valid id, name, and price."
			});
			return;
		}

		const payload = {
			id,
			name: form.name.trim(),
			price,
			description: form.description.trim()
		};

		try {
			if (editingId === null) {
				await api.post("/product", payload);
				setMessage({ type: "success", text: "Product created successfully." });
			} else {
				await api.put(`/updateproduct/${editingId}`, payload);
				setMessage({ type: "success", text: "Product updated successfully." });
			}

			await refreshProducts();
			resetForm();
		} catch (error) {
			setMessage({
				type: "error",
				text: error?.response?.data || "Request failed. Please check the backend."
			});
		}
	};

	const handleEdit = (product) => {
		setEditingId(product.id);
		setForm({
			id: String(product.id),
			name: product.name,
			price: String(product.price),
			description: product.description || ""
		});
	};

	const handleDelete = async (productId) => {
		try {
			await api.delete(`/product/${productId}`);
			await refreshProducts();
			if (editingId === productId) {
				resetForm();
			}
			setMessage({ type: "success", text: "Product deleted successfully." });
		} catch (error) {
			setMessage({
				type: "error",
				text: error?.response?.data || "Delete failed. Please check the backend."
			});
		}
	};

	return (
		<div className="admin-shell">
			<div className="ambient ambient-one" />
			<div className="ambient ambient-two" />

			<main className="admin-page">
				<header className="admin-header">
					<div>
						<p className="eyebrow">FastAPI Product Console</p>
						<h1>Manage products from the backend</h1>
						<p className="subtitle">
							Create, edit, fetch, and delete records through your FastAPI routes.
						</p>
					</div>
					<div className="header-actions">
						<input
							className="search"
							type="search"
							placeholder="Search by name, description, or id"
							value={search}
							onChange={(event) => setSearch(event.target.value)}
						/>
						<span className="status">{filteredProducts.length} items</span>
					</div>
				</header>

				{message.text ? (
					<div className={`notice notice-${message.type}`}>{message.text}</div>
				) : null}

				<section className="admin-layout">
					<form className="panel composer" onSubmit={handleSubmit}>
						<h2>{editingId === null ? "Add Product" : "Edit Product"}</h2>
						<label>
							ID
							<input
								required
								type="number"
								name="id"
								min="1"
								step="1"
								value={form.id}
								onChange={handleChange}
								placeholder="1"
							/>
						</label>
						<label>
							Name
							<input
								required
								name="name"
								value={form.name}
								onChange={handleChange}
								placeholder="Product name"
							/>
						</label>
						<label>
							Price
							<input
								required
								type="number"
								name="price"
								min="0"
								step="1"
								value={form.price}
								onChange={handleChange}
								placeholder="0"
							/>
						</label>
						<label>
							Description
							<textarea
								name="description"
								value={form.description}
								onChange={handleChange}
								placeholder="Short description"
								rows="4"
							/>
						</label>
						<div className="form-actions">
							<button className="primary" type="submit">
								{editingId === null ? "Create" : "Save"}
							</button>
							<button className="ghost" type="button" onClick={resetForm}>
								Clear
							</button>
						</div>
					</form>

					<div className="panel table-panel">
						<div className="table-heading">
							<h2>Product List</h2>
							<span>{loading ? "Loading..." : `${products.length} loaded`}</span>
						</div>
						<div className="table">
							<div className="table-row header">
								<span>ID</span>
								<span>Name</span>
								<span>Price</span>
								<span>Description</span>
								<span>Actions</span>
							</div>
							{filteredProducts.map((product) => (
								<div className="table-row" key={product.id}>
									<span className="mono">#{product.id}</span>
									<span>{product.name}</span>
									<span>${product.price}</span>
									<span className="description-cell">{product.description || "-"}</span>
									<div className="actions">
										<button className="ghost" type="button" onClick={() => handleEdit(product)}>
											Edit
										</button>
										<button className="danger" type="button" onClick={() => handleDelete(product.id)}>
											Delete
										</button>
									</div>
								</div>
							))}
							{!loading && filteredProducts.length === 0 ? (
								<div className="table-row empty">
									<span>No products found.</span>
								</div>
							) : null}
						</div>
					</div>
				</section>
			</main>
		</div>
	);
}

export default App;
