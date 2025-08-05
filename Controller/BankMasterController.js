import Bank from "../Model/BankMasterModel.js";
import Banker from "../Model/BankerModel.js";
import Product from "../Model/CreateProductModel.js";

// Get all banks
export const getAllBanks = async (req, res) => {
  try {
    const banks = await Bank.find().populate("bankers").populate("products");
    res.status(200).json(banks);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

// Get a single bank
export const getBank = async (req, res) => {
  const { id } = req.params;

  try {
    const bank = await Bank.findById(id)
      .populate("bankers") // bankers populate रहेगा
      .populate({
        path: "products.product", // nested populate
        model: "Product", // explicitly mention model
        select: "name" // सिर्फ name field लाने के लिए (optional)
      });

    if (!bank) {
      return res.status(404).json({ message: "Bank not found" });
    }

    res.status(200).json(bank);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Create a new bank
// export const createBank = async (req, res) => {
//   const bankData = req.body;

//   try {
//     const newBank = new Bank(bankData);
//     const products = await Product.find();

//     newBank.products = products;
//     await newBank.save();

//     res.status(201).json(newBank);
//   } catch (error) {
//     res.status(409).json({ message: error.message });
//   }
// };


// controllers/bankController.js or similar

export const createBank = async (req, res) => {
  try {
    const { name, branch, city, state, pincode, address } = req.body;

    // ✅ Step 1: Fetch all products
    const allProducts = await Product.find();

    // ✅ Step 2: Create the new bank with all products added
    const newBank = new Bank({
      name,
      branch,
      city,
      state,
      pincode,
      address,
      products: allProducts.map(product => ({
        product: product._id,
        isActive: false, // default to false
      })),
    });

    // ✅ Step 3: Save and return
    await newBank.save();
    res.status(201).json({ message: "Bank created successfully", bank: newBank });

  } catch (error) {
    console.error("❌ Error creating bank:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};


// this new will for next 
// Create a new bank and link all existing products with isActive: false
// export const createBank = async (req, res) => {
//   try {
//     const { name, ...otherFields } = req.body;

//     // ✅ Fetch all products (only _id)
//     const products = await ProductMasterModel.find({}, "_id");

//     // ✅ Prepare product references with isActive = false
//     const productRefs = products.map((p) => ({
//       product: p._id,
//       isActive: false
//     }));

//     // ✅ Create new bank with linked products
//     const newBank = new BankMasterModel({
//       name,
//       ...otherFields,
//       products: productRefs
//     });

//     await newBank.save();

//     res.status(201).json({
//       statusCode: 201,
//       data: newBank,
//       message: "Bank created successfully with default products"
//     });
//   } catch (error) {
//     res.status(500).json({
//       message: error.message || "Error creating bank"
//     });
//   }
// };




// Update a bank
export const updateBank = async (req, res) => {
  const { id } = req.params;
  const bankData = req.body;

  try {
    const updatedBank = await Bank.findByIdAndUpdate(id, bankData, {
      new: true,
      runValidators: true,
    });

    if (!updatedBank)
      return res.status(404).json({ message: "Bank not found" });

    res.status(200).json(updatedBank);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete a bank
export const deleteBank = async (req, res) => {
  const { id } = req.params;

  try {
    // First delete all bankers associated with this bank
    await Banker.deleteMany({ bank: id });

    // Then delete the bank
    const deletedBank = await Bank.findByIdAndDelete(id);

    if (!deletedBank)
      return res.status(404).json({ message: "Bank not found" });

    res
      .status(200)
      .json({ message: "Bank and associated bankers deleted successfully" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Get all bankers for a specific bank
export const getBankBankers = async (req, res) => {
  const { bankId } = req.params;

  try {
    const bankers = await Banker.find({ bank: bankId });
    res.status(200).json(bankers);
  } catch (error) {
    res.status(404).json({ message: error.message });
  }
};

export const updateProductStatusByBank = async (req, res) => {
  const { bankId, productId, status } = req.params;
  console.log("✅ Received Params:", { bankId, productId, status });

  try {
    // Step 1: Find the bank and populate the products
    const bank = await Bank.findById(bankId).populate("products.product");
    console.log("🔍 Fetched Bank:", bank);

    if (!bank) {
      console.log("❌ Bank not found");
      return res.status(404).json({ message: "Bank not found" });
    }

    // Step 2: Find the product entry inside the bank
    const productEntry = bank.products.find(
      (p) => p?.product?._id?.toString() === productId
    );
    console.log("🔍 Matched Product Entry in Bank:", productEntry);

    if (!productEntry) {
      console.log("❌ Product not associated with this bank");
      return res.status(400).json({ message: "Product not associated with this bank" });
    }

    // Step 3: Update the isActive status
    const newStatus = status === "true";
    console.log(`🔄 Updating isActive from ${productEntry.isActive} to ${newStatus}`);
    productEntry.isActive = newStatus;

    // Step 4: Save the updated bank
    const savedBank = await bank.save();
    console.log("💾 Bank saved:", savedBank);

    // Step 5: Return the populated product with isActive
    return res.status(200).json({
      statusCode: 200,
      data: {
        product: {
          _id: productEntry.product._id,
          name: productEntry.product.name,
        },
        isActive: productEntry.isActive,
      },
      message: "Product status updated successfully for the bank"
    });
  } catch (error) {
    console.error("❗ Error updating product status:", error);
    return res.status(500).json({
      message: error.message || "Something went wrong updating product status",
    });
  }
};


export const getBankWithProducts = async (req, res) => {
  try {
    const bankId = req.params.id;

    const bank = await Bank.findById(bankId)
      .populate('products.product'); // populate full product info

    if (!bank) {
      return res.status(404).json({ message: 'Bank not found' });
    }

    res.status(200).json({ products: bank.products });
  } catch (error) {
    console.error('Error fetching bank products:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

