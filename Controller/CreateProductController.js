import mongoose from "mongoose";
import Product from '../Model/CreateProductModel.js';
import { ApiResponse } from '../Utils/ApiResponse.js';
import BankMasterModel from "../Model/BankMasterModel.js"

const createProduct = async (req, res) => {
  try {
    const { name, features } = req.body;

    // 1. Create and save product
    const newProduct = new Product({ name, features });
    await newProduct.save();

    // 2. Get all banks
    const banks = await BankMasterModel.find();

    // 3. Prepare bulk operations
    const bulkOps = banks.map(bank => ({
      updateOne: {
        filter: { _id: bank._id },
        update: {
          $push: {
            products: {
              product: newProduct._id,
              isActive: false // ✅ Or fetch from req.body, or set per bank logic
            }
          }
        }
      }
    }));

    // 4. Execute bulk update
    if (bulkOps.length > 0) {
      await BankMasterModel.bulkWrite(bulkOps);
    }

    res.status(201).json(
      new ApiResponse(200, { newProduct }, "Product created and added to all banks")
    );
  } catch (err) {
    res.status(500).json({ message: 'Error creating product', error: err.message });
  }
};


const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find();
    res.status(200).json(new ApiResponse(200, products, "Products fetched successfully"));
  } catch (err) {
    res.status(500).json({ message: 'Error fetching products', error: err.message });
  }
};

const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Product not found' });
    res.status(200).json(product);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching product', error: err.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { name, features } = req.body;
    const updatedProduct = await Product.findByIdAndUpdate(
      req.params.id,
      { name, features },
      { new: true }
    );
    res.status(200).json(new ApiResponse(200, updatedProduct, "Product updated successfully"));
  } catch (err) {
    res.status(500).json({ message: 'Error updating product', error: err.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const productId = req.params.id;

    const deletedProduct = await Product.findByIdAndDelete(productId);

    if (!deletedProduct) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.status(200).json({ message: 'Product deleted successfully and removed from banks.' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting product', error: err.message });
  }
};


const updateProductStatusByBank = async (req, res) => {
  const { bankId, productId, status } = req.params;

  try {
    const bank = await BankMasterModel.findById(bankId);
    if (!bank) {
      return res.status(404).json({ message: "Bank not found" });
    }

    const productObjectId = new mongoose.Types.ObjectId(productId);

    // ✅ Try to find product entry
    let productIndex = bank.products.findIndex(
      (p) => p.product && p.product.equals(productObjectId)
    );

    if (productIndex === -1) {
      // ✅ If product is not associated yet, push a new entry
      bank.products.push({
        product: productObjectId,
        isActive: status === "true"
      });
    } else {
      // ✅ Update existing product status
      bank.products[productIndex].isActive = status === "true";
    }

    // ✅ Mark modified
    bank.markModified("products");

    await bank.save();

    res.status(200).json({
      statusCode: 200,
      data: bank.products[productIndex] || bank.products[bank.products.length - 1], // send updated or newly added entry
      message: "Product status updated successfully for the bank",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message || "Something went wrong updating product status",
    });
  }
};


export {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  updateProductStatusByBank
 
};






// ----------------------------------------------------------------------------------

// import Product from '../models/Product.js';
// import Bank from '../models/Bank.js';

// // Create a new product
// export const createProduct = async (req, res) => {
//   const { bankId } = req.params;
//   const productData = { ...req.body, bank: bankId };

//   try {
//     const bank = await Bank.findById(bankId);
//     if (!bank) return res.status(404).json({ message: 'Bank not found' });

//     const newProduct = new Product(productData);
//     await newProduct.save();

//     // Add product to bank's products array
//     bank.products.push(newProduct._id);
//     await bank.save();

//     res.status(201).json(newProduct);
//   } catch (error) {
//     res.status(400).json({ message: error.message });
//   }
// };

// // Get all products for a bank
// export const getBankProducts = async (req, res) => {
//   const { bankId } = req.params;

//   try {
//     const products = await Product.find({ bank: bankId });
//     res.status(200).json(products);
//   } catch (error) {
//     res.status(404).json({ message: error.message });
//   }
// };

// // Other CRUD operations can be added similarly