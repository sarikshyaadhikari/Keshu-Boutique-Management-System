//Imports the React Hook used to manage changing data.
import { useState } from "react";

import "./Inventory.css";

const initialInventory = [
    {
        id: 1,
        name: "saree",
        category: "Traditional Wear",
        size: "L",
        colour: "red",
        stock_quantity: 2,
        reorderLevel:  5
    },
    {
        id: 2,
        name: "Kurti",
        category: "Traditional wear",
        size: "M",
        colour: "red",
        stock_quantity: 32,
        reorderLevel: 5
    },

    {
        id: 3,
        name: "Lehenga",
        category: "Traditional wear",
        size: "L",
        colour: "Black",
        stock_quantity: 8,
        reorderLevel: 5
    },
    {
        id: 4,
        name: "Tops",
        category: "Casual wear",
        size: "M",
        colour: "Blue",
        stock_quantity: 20,
        reorderLevel: 5
    },
    {
        id: 5,
        name: "Accessories",
        category: "Accessories",
        size: "OS",
        colour: "Maroon",
        stock_quantity: 50,
        reorderLevel: 5

    }
];


function Inventory() {
    const [Inventory, setInventory] = useState(initialInventory);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const filteredInventory = Inventory.filter((product)=>{
    const matchesSearch = product.name
    .toLowerCase()
    .includes(search.toLowerCase());
    const matchesCategory =
    category === "All" ||
    product.category === category;
    return matchesSearch && matchesCategory;
    });
    function getStockStatus(quantity, reorderLevel)
    {
        if(quantity === 0)
        {
            return "Out of Stock";
        }
        else if(quantity <= reorderLevel)
        {
            return "Low Stock";
        }
        else
        {
            return "In Stock";
        }
    }
    return (
        <section className="panel inventory-page">
            <h2>Inventory Management</h2>
            <p>Monitor and manage your inventory stock</p>
            <div className="inventory-filters">
                <input
                    type="text"
                    placeholder="Search products..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                >
                    <option>All Categories</option>
                    {[...new Set(Inventory.map((product) => product.category))]
                    .map((item) => (
                        <option key={item} value={item}>
                            {item}
                        </option>
                    ))}
                    
                </select>
            </div>
          <div className="inventory-table-wrapper">
  <table className="inventory-table">

    <thead>
      <tr>
        <th>Product Name</th>
        <th>Size</th>
        <th>Colour</th>
        <th>Available</th>
        <th>Reorder Level</th>
        <th>Status</th>
      </tr>
    </thead>

    <tbody>
      {filteredInventory.map((product) => (
        <tr key={product.id}>
          <td>{product.name}</td>
          <td>{product.size}</td>
          <td>{product.colour}</td>
          <td>{product.stock_quantity}</td>
          <td>{product.reorderLevel}</td>
         <td>
  <span className={
    product.stock_quantity === 0
      ? "inventory-out-stock"
      : product.stock_quantity <= product.reorderLevel
      ? "inventory-low-stock"
      : "inventory-in-stock"
  }>
    {getStockStatus(
      product.stock_quantity,
      product.reorderLevel
    )}
  </span>
</td>
        </tr>
      ))}
    </tbody>

  </table>
</div>  
        </section>
    );


}
export default Inventory;
