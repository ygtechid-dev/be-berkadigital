// server.js
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const CryptoJS = require('crypto-js');
require('dotenv').config();

const app = express();
const port = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Mock database - dalam implementasi nyata gunakan database seperti PostgreSQL/MongoDB
let users = [];
let transactions = [];
let products = [
  {
    id: 1,
    name: "iPhone 12 Pro",
    price: 4000000,
    originalPrice: 12000000,
    condition: "Excellent",
    stock: 5,
    category: "smartphone",
    images: 'https://ygtechdev.my.id/files/photo-1750342952859-169872520.jpg',
    description: "iPhone 12 Pro dengan penyimpanan 128 GB dan warna Pacific Blue. Kondisi excellent, layar jernih, performa kencang, dan cocok untuk penggunaan sehari-hari maupun kerja.",
    seller_notes: "Bekas pakai pribadi, kondisi masih sangat mulus. Body dan layar tanpa goresan, baterai sekitar 90%. Semua fitur normal. Dijual karena upgrade ke seri terbaru.",
    specifications: [
        { key: 'Penyimpanan', value: '128 GB' },
        { key: 'Warna', value: 'Pacific Blue' },
        { key: 'Kondisi Baterai', value: '90%' },
        { key: 'Garansi', value: 'Tidak ada' }
    ]
  },
  {
    id: 2,
    name: "MacBook Air M1",
    price: 4500000,
    originalPrice: 16000000,
    condition: "Very Good",
    stock: 3,
    category: "laptop",
    images: 'https://ygtechdev.my.id/files/photo-1750343002864-494192792.jpg',
    description: "Laptop ringan dengan prosesor Apple M1, RAM 8 GB, SSD 256 GB, dan layar 13.3 inci. Cocok untuk kuliah, kerja remote, maupun kebutuhan kreatif ringan.",
    seller_notes: "Bekas pemakaian pribadi, performa masih sangat kencang. Ada sedikit pemakaian wajar di body tapi fungsi normal semua. Baterai awet, box & charger original lengkap.",
    specifications: [
        { key: 'Chip', value: 'Apple M1' },
        { key: 'RAM', value: '8 GB' },
        { key: 'SSD', value: '256 GB' },
        { key: 'Ukuran Layar', value: '13.3 inci' }
    ]
  },
  {
    id: 3,
    name: "Samsung Galaxy S21 Ultra",
    price: 3200000,
    originalPrice: 18000000,
    condition: "Good",
    stock: 8,
    category: "smartphone",
    images: 'https://i.guim.co.uk/img/media/460229e455cd38808a11b1d0ebe866fcfd5f06ae/373_437_4638_2783/master/4638.jpg?width=1200&height=1200&quality=85&auto=format&fit=crop&s=a738f3c6316aaa69b8ffffbd56933c78',
    description: "Smartphone flagship dengan layar besar, kamera berkualitas tinggi, penyimpanan 256 GB, dan dukungan S Pen. Cocok untuk multitasking dan fotografi.",
    seller_notes: "Pemakaian 1.5 tahun, kamera dan layar masih jernih. Ada lecet kecil di body akibat pemakaian normal. S Pen masih ada dan berfungsi. Sudah terpasang tempered glass & case.",
    specifications: [
        { key: 'Penyimpanan', value: '256 GB' },
        { key: 'Warna', value: 'Phantom Black' },
        { key: 'Kondisi Baterai', value: '85%' },
        { key: 'Garansi', value: 'Sudah habis' },
        { key: 'S Pen', value: 'Ada & berfungsi' }
    ]
  },
  {
    id: 4,
    name: "iPad Pro 11 inch M2",
    price: 7500000,
    originalPrice: 15000000,
    condition: "Excellent",
    stock: 2,
    category: "tablet",
    images: 'https://images.tokopedia.net/img/cache/700/VqbcmM/2024/2/19/f0bc6343-bf94-4d4b-8156-8722466312f5.jpg',
    description: "iPad Pro 11 inci dengan chip M2, penyimpanan 128 GB, dan dukungan Apple Pencil & Magic Keyboard. Sangat cocok untuk desain grafis, editing, dan kebutuhan profesional.",
    seller_notes: "Jarang dipakai, kondisi seperti baru. Bonus Apple Pencil Gen 2 & Magic Keyboard. Masih garansi resmi iBox 8 bulan lagi.",
    specifications: [
        { key: 'Penyimpanan', value: '128 GB' },
        { key: 'Warna', value: 'Space Gray' },
        { key: 'Kondisi Baterai', value: '98%' },
        { key: 'Garansi', value: '8 bulan lagi' },
        { key: 'Include', value: 'Apple Pencil + Magic Keyboard' }
    ]
  },
  {
    id: 5,
    name: "Lenovo ThinkPad X1 Carbon",
    price: 6800000,
    originalPrice: 25000000,
    condition: "Very Good",
    stock: 1,
    category: "laptop",
    images: 'https://www.static-src.com/wcsstore/Indraprastha/images/catalog/full//catalog-image/MTA-50118005/lenovo_laptop_lenovo_thinkpad_x1_carbon_core_i7gen5_ram_8gb_ssd256_14-_super_slim_ringan_full01_7ee9ed87.jpg',
    description: "Laptop bisnis premium dengan Intel Core i7 Gen 10, RAM 16 GB, SSD 512 GB, dan layar 14 inci FHD. Ringan dan kuat, ideal untuk profesional.",
    seller_notes: "Bekas kantor, terawat dengan baik. Keyboard sangat nyaman dipakai, baterai masih tahan seharian. Body kokoh dan ringan.",
    specifications: [
        { key: 'Processor', value: 'Intel Core i7 Gen 10' },
        { key: 'RAM', value: '16 GB' },
        { key: 'SSD', value: '512 GB NVMe' },
        { key: 'Ukuran Layar', value: '14 inci FHD' },
        { key: 'Berat', value: '1.09 kg' }
    ]
  }
];


// iPAYMU Configuration
// const IPAYMU_VA = '0000001288676389';
// const IPAYMU_API_KEY = 'SANDBOX56AC93C8-98D1-45F4-9166-3E519755BCD6';
// const IPAYMU_BASE_URL = 'https://sandbox.ipaymu.com/api/v2';

const IPAYMU_VA = '1179001088223324';
const IPAYMU_API_KEY = '607C3040-4C95-4BCD-B446-88CD555C33BB';
const IPAYMU_BASE_URL = 'https://my.ipaymu.com/api/v2';

// Generate iPAYMU Signature
const generateSignature = (body, method = 'POST') => {
  const bodyString = JSON.stringify(body);
  const bodyHash = CryptoJS.SHA256(bodyString).toString(CryptoJS.enc.Hex).toLowerCase();
  const stringToSign = `${method}:${IPAYMU_VA}:${bodyHash}:${IPAYMU_API_KEY}`;
  const signature = CryptoJS.HmacSHA256(stringToSign, IPAYMU_API_KEY).toString(CryptoJS.enc.Hex);
  return signature;
};

// Utility Functions
const generateId = () => Date.now().toString();
const formatPrice = (price) => new Intl.NumberFormat('id-ID', {
  style: 'currency',
  currency: 'IDR',
  minimumFractionDigits: 0
}).format(price);

// ===================
// AUTH ENDPOINTS
// ===================

// Register User
app.post('/api/auth/register', async (req, res) => {
  try {
    const { nama_lengkap, email, nomor_wa, password, alamat } = req.body;
    
    // Validasi input
    if (!nama_lengkap || !email || !nomor_wa || !password) {
      return res.status(400).json({ 
        success: false, 
        message: 'Semua field wajib diisi' 
      });
    }
    
    // Check if user already exists
    const existingUser = users.find(u => u.email === email || u.nomor_wa === nomor_wa);
    if (existingUser) {
      return res.status(400).json({ 
        success: false, 
        message: 'Email atau nomor WhatsApp sudah terdaftar' 
      });
    }
    
    // Create new user
    const newUser = {
      id: generateId(),
      nama_lengkap,
      email,
      nomor_wa,
      password, // In production, hash this password
      alamat: alamat || '',
      created_at: new Date().toISOString()
    };
    
    users.push(newUser);
    
    // Remove password from response
    const { password: _, ...userResponse } = newUser;
    
    res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      data: userResponse
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server'
    });
  }
});

// Login User
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password harus diisi'
      });
    }
    
    // Find user
    const user = users.find(u => u.email === email && u.password === password);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah'
      });
    }
    
    // Remove password from response
    const { password: _, ...userResponse } = user;
    
    res.json({
      success: true,
      message: 'Login berhasil',
      data: userResponse
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan server'
    });
  }
});

// ===================
// PRODUCT ENDPOINTS
// ===================

// Get All Products
app.get('/api/products', (req, res) => {
  try {
    const { category, search } = req.query;
    
    let filteredProducts = [...products];
    
    if (category) {
      filteredProducts = filteredProducts.filter(p => p.category.toLowerCase() === category.toLowerCase());
    }
    
    if (search) {
      filteredProducts = filteredProducts.filter(p => 
        p.name.toLowerCase().includes(search.toLowerCase())
      );
    }
    
    res.json({
      success: true,
      data: filteredProducts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data produk'
    });
  }
});

// Get Product by ID
app.get('/api/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const product = products.find(p => p.id === parseInt(id));
    
    if (!product) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan'
      });
    }
    
    res.json({
      success: true,
      data: product
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data produk'
    });
  }
});

// ===================
// TRANSACTION ENDPOINTS
// ===================

// Create Transaction
app.post('/api/transactions', async (req, res) => {
  try {
    const { 
      user_id, 
      items, 
      shipping_address, 
      payment_method,
      buyer_name,
      buyer_email,
      buyer_phone 
    } = req.body;
    
    // Validasi input
    if (!user_id || !items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Data transaksi tidak valid'
      });
    }
    
    // Calculate total
    let total_amount = 0;
    const transaction_items = [];
    
    for (const item of items) {
      const product = products.find(p => p.id === item.product_id);
      if (!product) {
        return res.status(404).json({
          success: false,
          message: `Produk dengan ID ${item.product_id} tidak ditemukan`
        });
      }
      
      if (product.stock < item.quantity) {
        return res.status(400).json({
          success: false,
          message: `Stok produk ${product.name} tidak mencukupi`
        });
      }
      
      const item_total = product.price * item.quantity;
      total_amount += item_total;
      
      transaction_items.push({
        product_id: product.id,
        product_name: product.name,
        price: product.price,
        quantity: item.quantity,
        total: item_total
      });
    }
    
    // Create transaction
    const transaction = {
      id: generateId(),
      user_id,
      order_number: `BRK-${Date.now()}`,
      items: transaction_items,
      total_amount,
      shipping_address: shipping_address || '',
      payment_method: payment_method || 'transfer',
      status: 'pending',
      buyer_name: buyer_name || '',
      buyer_email: buyer_email || '',
      buyer_phone: buyer_phone || '',
      created_at: new Date().toISOString()
    };
    
    transactions.push(transaction);
    
    // Update product stock
    for (const item of items) {
      const productIndex = products.findIndex(p => p.id === item.product_id);
      if (productIndex !== -1) {
        products[productIndex].stock -= item.quantity;
      }
    }
    
    res.status(201).json({
      success: true,
      message: 'Transaksi berhasil dibuat',
      data: transaction
    });
  } catch (error) {
    console.error('Transaction creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat transaksi'
    });
  }
});

// Get User Transactions
app.get('/api/transactions/user/:userId', (req, res) => {
  try {
    const { userId } = req.params;
    const userTransactions = transactions.filter(t => t.user_id === userId);
    
    res.json({
      success: true,
      data: userTransactions
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data transaksi'
    });
  }
});

// Get Transaction by ID
app.get('/api/transactions/:id', (req, res) => {
  try {
    const { id } = req.params;
    const transaction = transactions.find(t => t.id === id);
    
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan'
      });
    }
    
    res.json({
      success: true,
      data: transaction
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data transaksi'
    });
  }
});

// ===================
// PAYMENT ENDPOINTS (iPAYMU)
// ===================

// Create QRIS Payment
app.post('/api/payment/create-qris', async (req, res) => {
  try {
    const {
      transaction_id,
      amount,
      buyer_name,
      buyer_email,
      buyer_phone
    } = req.body;
    
    if (!transaction_id || !amount || !buyer_name || !buyer_phone) {
      return res.status(400).json({
        success: false,
        message: 'Data pembayaran tidak lengkap'
      });
    }
    
    // Find transaction
    const transaction = transactions.find(t => t.id === transaction_id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan'
      });
    }
    
    // Prepare iPAYMU payload
    const payload = {
      account: IPAYMU_VA,
      name: buyer_name,
      email: buyer_email || `${buyer_phone}@berkadigital.com`,
      phone: buyer_phone,
      amount: parseFloat(amount),
      paymentMethod: 'qris',
      paymentChannel: 'qris',
      orderNumber: transaction.order_number,
       notifyUrl: `https://berkadigital.biz.id`,
      description: `Pembayaran untuk order ${transaction.order_number}`,
      expired: 24,
      referenceId: transaction.order_number
    };
    
    const signature = generateSignature(payload);
    const timestamp = new Date().toISOString();
    
    // Make request to iPAYMU
    const response = await axios.post(
      `${IPAYMU_BASE_URL}/payment/direct`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          'va': IPAYMU_VA,
          'signature': signature,
          'timestamp': timestamp
        }
      }
    );
    
    if (response.data.Status === 200) {
    console.log('====================================');
    console.log('resip', response.data);
    console.log('====================================');
      // Update transaction with payment info
      const transactionIndex = transactions.findIndex(t => t.id === transaction_id);
      if (transactionIndex !== -1) {
        transactions[transactionIndex].payment_id = response.data.Data.TransactionId;
        transactions[transactionIndex].qr_string = response.data.Data.QrString;
        transactions[transactionIndex].payment_expired = response.data.Data.Expired;
      }
      
      res.json({
        success: true,
        message: 'QRIS berhasil dibuat',
        data: {
          transaction_id: response.data.Data.TransactionId,
          qr_string: response.data.Data.QrString,
          amount: amount,
          expired: response.data.Data.Expired,
          order_number: transaction.order_number,
          qr_image: response.data.Data.QrImage
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: response.data || 'Gagal membuat QRIS'
      });
    }
  } catch (error) {
    console.error('QRIS creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat QRIS'
    });
  }
});

// Create Retail Payment (Alfamart/Indomaret)
app.post('/api/payment/create-retail', async (req, res) => {
  try {
    const {
      transaction_id,
      amount,
      buyer_name,
      buyer_email,
      buyer_phone,
      payment_channel // 'alfamart' or 'indomaret'
    } = req.body;
    
    if (!transaction_id || !amount || !buyer_name || !buyer_phone || !payment_channel) {
      return res.status(400).json({
        success: false,
        message: 'Data pembayaran tidak lengkap'
      });
    }
    
    const validChannels = ['alfamart', 'indomaret'];
    if (!validChannels.includes(payment_channel.toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Payment channel tidak valid'
      });
    }
    
    // Find transaction
    const transaction = transactions.find(t => t.id === transaction_id);
    if (!transaction) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan'
      });
    }
    
    // Prepare iPAYMU payload
    const payload = {
      account: IPAYMU_VA,
      name: buyer_name,
      email: buyer_email || `${buyer_phone}@berkadigital.com`,
      phone: buyer_phone,
      amount: parseFloat(amount),
      paymentMethod: 'cstore',
      paymentChannel: payment_channel.toLowerCase(),
      orderNumber: transaction.order_number,
      notifyUrl: `https://berkadigital.biz.id`,
      description: `Pembayaran untuk order ${transaction.order_number} via ${payment_channel}`,
      expired: 24,
      referenceId: transaction.order_number
    };
    
    const signature = generateSignature(payload);
    const timestamp = new Date().toISOString();
    
    // Make request to iPAYMU
    const response = await axios.post(
      `${IPAYMU_BASE_URL}/payment/direct`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          'va': IPAYMU_VA,
          'signature': signature,
          'timestamp': timestamp
        }
      }
    );
    
    if (response.data.Status === 200) {
      const paymentCode = response.data.Data.PaymentNo || response.data.Data.PaymentCode;
      
      // Update transaction
      const transactionIndex = transactions.findIndex(t => t.id === transaction_id);
      if (transactionIndex !== -1) {
        transactions[transactionIndex].payment_id = response.data.Data.TransactionId;
        transactions[transactionIndex].payment_code = paymentCode;
        transactions[transactionIndex].payment_channel = payment_channel;
        transactions[transactionIndex].payment_expired = response.data.Data.Expired;
      }
      
      res.json({
        success: true,
        message: `Pembayaran ${payment_channel} berhasil dibuat`,
        data: {
          transaction_id: response.data.Data.TransactionId,
          payment_code: paymentCode,
          payment_channel: payment_channel,
          amount: amount,
          expired: response.data.Data.Expired,
          order_number: transaction.order_number,
          instructions: getPaymentInstructions(payment_channel, paymentCode)
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: response.data.Message || `Gagal membuat pembayaran ${payment_channel}`
      });
    }
  } catch (error) {
    console.error('Retail payment creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat membuat pembayaran'
    });
  }
});

// Payment Callback from iPAYMU
app.post('/api/payment/callback', async (req, res) => {
  try {
    console.log('Payment callback received:', req.body);
    
    const {
      trx_id,
      reference_id,
      status,
      status_code,
      amount
    } = req.body;
    
    // Find transaction by order number
    const transactionIndex = transactions.findIndex(t => t.order_number === reference_id);
    
    if (transactionIndex !== -1) {
      // Update transaction status based on payment status
      if (status === 'berhasil' || status_code === '1') {
        transactions[transactionIndex].status = 'paid';
        transactions[transactionIndex].paid_at = new Date().toISOString();
      } else if (status === 'gagal' || status_code === '0') {
        transactions[transactionIndex].status = 'failed';
      }
      
      transactions[transactionIndex].payment_status = status;
      transactions[transactionIndex].payment_status_code = status_code;
    }
    
    res.status(200).json({
      success: true,
      message: 'Callback processed'
    });
  } catch (error) {
    console.error('Payment callback error:', error);
    res.status(200).json({
      success: false,
      message: 'Callback error'
    });
  }
});

// Check Payment Status
app.post('/api/payment/check-status', async (req, res) => {
  try {
    const { transaction_id } = req.body;
    
    if (!transaction_id) {
      return res.status(400).json({
        success: false,
        message: 'Transaction ID required'
      });
    }
    
    const payload = { transactionId: transaction_id };
    const signature = generateSignature(payload);
    const timestamp = new Date().toISOString();
    
    const response = await axios.post(
      `${IPAYMU_BASE_URL}/transaction`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          'va': IPAYMU_VA,
          'signature': signature,
          'timestamp': timestamp
        }
      }
    );
    
    if (response.data.Status === 200) {
      res.json({
        success: true,
        data: response.data.Data
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Gagal mengecek status pembayaran'
      });
    }
  } catch (error) {
    console.error('Check payment status error:', error);
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengecek status pembayaran'
    });
  }
});

// ===================
// CONTENT ENDPOINTS
// ===================

// Get FAQ
app.get('/api/faq', (req, res) => {
  const faqData = [
    {
      id: 1,
      question: "Apakah produk yang dijual di Berka Digital original?",
      answer: "Ya, semua produk yang kami jual adalah original dan telah melalui quality check yang ketat. Kami hanya menjual produk elektronik bekas berkualitas dengan kondisi yang jelas tercantum pada setiap produk."
    },
    {
      id: 2,
      question: "Bagaimana sistem garansi di Berka Digital?",
      answer: "Kami memberikan garansi service 3-6 bulan untuk semua produk, tergantung kondisi barang. Garansi mencakup kerusakan teknis yang bukan disebabkan oleh kesalahan pengguna."
    },
    {
      id: 3,
      question: "Apakah bisa COD (Cash on Delivery)?",
      answer: "Ya, kami melayani COD untuk area Jakarta, Bogor, Depok, Tangerang, dan Bekasi. Untuk area lain, pembayaran dilakukan via transfer atau payment gateway yang tersedia."
    },
    {
      id: 4,
      question: "Berapa lama proses pengiriman?",
      answer: "Untuk COD dalam area Jabodetabek: 1-2 hari kerja. Untuk pengiriman ke luar area: 2-5 hari kerja tergantung lokasi tujuan dan ekspedisi yang dipilih."
    },
    {
      id: 5,
      question: "Bagaimana cara return/tukar produk?",
      answer: "Produk dapat di-return dalam 3 hari setelah diterima jika ada kerusakan atau tidak sesuai deskripsi. Produk harus dalam kondisi sama seperti saat diterima dengan kemasan lengkap."
    },
    {
      id: 6,
      question: "Apakah ada layanan trade-in?",
      answer: "Ya, kami menerima trade-in untuk gadget lama Anda. Nilai trade-in akan dievaluasi berdasarkan kondisi dan spesifikasi perangkat. Hubungi customer service untuk informasi lebih lanjut."
    },
    {
      id: 7,
      question: "Bagaimana cara mengecek keaslian produk?",
      answer: "Setiap produk dilengkapi dengan nomor seri yang dapat dicek di website resmi brand. Kami juga menyediakan video unboxing dan foto detail kondisi produk sebelum pengiriman."
    },
    {
      id: 8,
      question: "Apakah tersedia cicilan 0%?",
      answer: "Saat ini kami sedang dalam proses kerjasama dengan platform cicilan. Untuk sementara, pembayaran dapat dilakukan secara penuh atau melalui sistem layaway dengan down payment 50%."
    }
  ];
  
  res.json({
    success: true,
    data: faqData
  });
});

// Get Terms and Conditions
app.get('/api/terms', (req, res) => {
  const termsData = {
    title: "Syarat dan Ketentuan Berka Digital",
    last_updated: "01 Januari 2025",
    content: {
      introduction: "Dengan mengakses dan menggunakan layanan Berka Digital, Anda menyetujui untuk terikat dengan syarat dan ketentuan berikut. Jika Anda tidak setuju dengan syarat dan ketentuan ini, mohon untuk tidak menggunakan layanan kami.",
      sections: [
        {
          title: "1. Definisi",
          content: "Berka Digital adalah platform jual beli elektronik bekas berkualitas. 'Kami' merujuk pada Berka Digital sebagai penyedia layanan. 'Anda' merujuk pada pengguna layanan kami."
        },
        {
          title: "2. Penggunaan Layanan",
          content: "Anda harus berusia minimal 17 tahun atau memiliki izin orang tua/wali untuk menggunakan layanan kami. Anda bertanggung jawab atas keamanan akun dan kata sandi Anda. Dilarang menggunakan layanan untuk aktivitas ilegal atau melanggar hukum."
        },
        {
          title: "3. Produk dan Harga",
          content: "Semua produk adalah elektronik bekas berkualitas yang telah melalui quality check. Harga dapat berubah sewaktu-waktu tanpa pemberitahuan sebelumnya. Ketersediaan produk tidak dijamin hingga pembayaran dikonfirmasi."
        },
        {
          title: "4. Pemesanan dan Pembayaran",
          content: "Pemesanan dianggap sah setelah pembayaran dikonfirmasi. Kami menerima berbagai metode pembayaran termasuk transfer bank, e-wallet, dan COD untuk area tertentu. Pembayaran harus dilakukan dalam waktu yang ditentukan."
        },
        {
          title: "5. Pengiriman",
          content: "Waktu pengiriman bervariasi tergantung lokasi dan metode pengiriman yang dipilih. Risiko kerusakan selama pengiriman ditanggung oleh ekspedisi. Kami akan membantu proses klaim jika terjadi kerusakan."
        },
        {
          title: "6. Garansi dan Return",
          content: "Garansi service berlaku 3-6 bulan tergantung kondisi produk. Return dapat dilakukan dalam 3 hari setelah produk diterima dengan syarat dan ketentuan tertentu. Biaya return ditanggung pembeli kecuali ada kesalahan dari pihak kami."
        },
        {
          title: "7. Privasi dan Data",
          content: "Kami berkomitmen melindungi data pribadi Anda sesuai dengan kebijakan privasi kami. Data hanya digunakan untuk keperluan transaksi dan peningkatan layanan."
        },
        {
          title: "8. Pembatasan Tanggung Jawab",
          content: "Berka Digital tidak bertanggung jawab atas kerugian tidak langsung, insidental, atau konsekuensial. Tanggung jawab kami terbatas pada nilai produk yang dibeli."
        },
        {
          title: "9. Perubahan Syarat dan Ketentuan",
          content: "Kami berhak mengubah syarat dan ketentuan ini sewaktu-waktu. Perubahan akan diumumkan melalui website dan dianggap berlaku setelah dipublikasikan."
        },
        {
          title: "10. Hukum yang Berlaku",
          content: "Syarat dan ketentuan ini tunduk pada hukum Republik Indonesia. Setiap sengketa akan diselesaikan melalui mediasi atau pengadilan yang berwenang di Jakarta."
        }
      ],
      contact: {
        title: "Kontak",
        content: "Jika Anda memiliki pertanyaan tentang syarat dan ketentuan ini, silakan hubungi kami melalui email: legal@berkadigital.com atau WhatsApp: +62 812-3456-7890"
      }
    }
  };
  
  res.json({
    success: true,
    data: termsData
  });
});

// Get Refund Policy
app.get('/api/refund-policy', (req, res) => {
  const refundData = {
    title: "Kebijakan Pengembalian Dana (Refund Policy)",
    last_updated: "01 Januari 2025",
    content: {
      introduction: "Berka Digital berkomitmen memberikan kepuasan pelanggan. Kebijakan pengembalian dana ini menjelaskan kondisi dan prosedur untuk pengembalian dana.",
      sections: [
        {
          title: "1. Kondisi Refund",
          subsections: [
            {
              subtitle: "1.1 Refund Penuh (100%)",
              items: [
                "Produk yang diterima tidak sesuai dengan deskripsi",
                "Produk rusak saat diterima (bukan karena ekspedisi)",
                "Produk tidak berfungsi sama sekali",
                "Kami tidak dapat memenuhi pesanan dalam waktu yang dijanjikan"
              ]
            },
            {
              subtitle: "1.2 Refund Sebagian",
              items: [
                "Produk memiliki cacat minor yang tidak disebutkan dalam deskripsi",
                "Aksesori tidak lengkap (refund sebesar nilai aksesori)",
                "Masalah kosmetik yang signifikan tidak disebutkan"
              ]
            },
            {
              subtitle: "1.3 Tidak Ada Refund",
              items: [
                "Kerusakan akibat kesalahan pengguna",
                "Produk telah digunakan lebih dari periode return",
                "Perubahan pikiran pembeli tanpa alasan valid",
                "Kerusakan akibat ekspedisi (klaim melalui asuransi ekspedisi)"
              ]
            }
          ]
        },
        {
          title: "2. Prosedur Refund",
          content: "1. Hubungi customer service dalam waktu 3 hari setelah produk diterima\n2. Sediakan bukti pembelian dan foto/video kondisi produk\n3. Tim kami akan melakukan verifikasi\n4. Jika disetujui, return produk ke alamat yang ditentukan\n5. Refund akan diproses dalam 3-7 hari kerja setelah produk diterima kembali"
        },
        {
          title: "3. Waktu Pemrosesan",
          subsections: [
            {
              subtitle: "3.1 Verifikasi Klaim",
              content: "1-2 hari kerja untuk verifikasi dokumen dan kondisi produk"
            },
            {
              subtitle: "3.2 Pemrosesan Refund",
              items: [
                "Transfer Bank: 3-5 hari kerja",
                "E-wallet: 1-3 hari kerja", 
                "Kartu Kredit: 7-14 hari kerja (tergantung bank)",
                "COD: Refund cash dalam 3-7 hari kerja"
              ]
            }
          ]
        },
        {
          title: "4. Biaya Return",
          content: "Biaya pengiriman return ditanggung pembeli kecuali:\n- Kesalahan pengiriman dari pihak kami\n- Produk rusak/cacat dari awal\n- Produk tidak sesuai deskripsi\n\nUntuk kasus di atas, kami akan menanggung biaya return atau mengirim kurir untuk pickup."
        },
        {
          title: "5. Kondisi Produk Return",
          items: [
            "Produk harus dalam kondisi sama seperti diterima",
            "Kemasan dan aksesori harus lengkap",
            "Tidak ada tanda-tanda pemakaian berlebihan",
            "Segel garansi (jika ada) tidak boleh rusak"
          ]
        },
        {
          title: "6. Pengecualian",
          items: [
            "Produk custom atau modifikasi khusus",
            "Produk dengan nilai di bawah Rp 100.000 (hanya tukar produk)",
            "Produk sale/clearance dengan kondisi khusus",
            "Produk konsinyasi dari pihak ketiga"
          ]
        },
        {
          title: "7. Dispute Resolution",
          content: "Jika terjadi sengketa terkait refund:\n1. Mediasi internal dengan customer service\n2. Escalation ke manager jika diperlukan\n3. Arbitrase melalui platform e-commerce (jika berlaku)\n4. Penyelesaian hukum sesuai jurisdiksi Indonesia"
        }
      ],
      contact: {
        title: "Hubungi Kami untuk Refund",
        content: "Email: refund@berkadigital.com\nWhatsApp: +62 812-3456-7890\nJam Operasional: Senin-Sabtu 09:00-17:00 WIB"
      }
    }
  };
  
  res.json({
    success: true,
    data: refundData
  });
});

// Helper function for payment instructions
function getPaymentInstructions(channel, code) {
  const instructions = {
    alfamart: [
      "Kunjungi gerai Alfamart/Alfamidi terdekat",
      `Sampaikan ke kasir kode pembayaran: ${code}`,
      "Bayar sesuai nominal yang ditampilkan",
      "Simpan bukti pembayaran dari kasir",
      "Pembayaran akan otomatis terverifikasi"
    ],
    indomaret: [
      "Kunjungi gerai Indomaret terdekat", 
      `Sampaikan ke kasir kode pembayaran: ${code}`,
      "Bayar sesuai nominal yang ditampilkan",
      "Simpan bukti pembayaran dari kasir",
      "Pembayaran akan otomatis terverifikasi"
    ]
  };
  
  return instructions[channel.toLowerCase()] || [];
}

// ===================
// ADMIN ENDPOINTS
// ===================

// Get All Transactions (Admin)
app.get('/api/admin/transactions', (req, res) => {
  try {
    const { status, date_from, date_to } = req.query;
    
    let filteredTransactions = [...transactions];
    
    if (status) {
      filteredTransactions = filteredTransactions.filter(t => t.status === status);
    }
    
    if (date_from) {
      filteredTransactions = filteredTransactions.filter(t => 
        new Date(t.created_at) >= new Date(date_from)
      );
    }
    
    if (date_to) {
      filteredTransactions = filteredTransactions.filter(t => 
        new Date(t.created_at) <= new Date(date_to)
      );
    }
    
    res.json({
      success: true,
      data: filteredTransactions,
      total: filteredTransactions.length
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil data transaksi'
    });
  }
});

// Update Transaction Status (Admin)
app.put('/api/admin/transactions/:id/status', (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;
    
    const validStatuses = ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'];
    
    if (!validStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status tidak valid'
      });
    }
    
    const transactionIndex = transactions.findIndex(t => t.id === id);
    
    if (transactionIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Transaksi tidak ditemukan'
      });
    }
    
    transactions[transactionIndex].status = status;
    transactions[transactionIndex].admin_notes = notes || '';
    transactions[transactionIndex].updated_at = new Date().toISOString();
    
    res.json({
      success: true,
      message: 'Status transaksi berhasil diperbarui',
      data: transactions[transactionIndex]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memperbarui status transaksi'
    });
  }
});

// Add Product (Admin)
app.post('/api/admin/products', (req, res) => {
  try {
    const { 
      name, 
      price, 
      originalPrice, 
      condition, 
      stock, 
      category, 
      description,
      images 
    } = req.body;
    
    if (!name || !price || !condition || !stock || !category) {
      return res.status(400).json({
        success: false,
        message: 'Data produk tidak lengkap'
      });
    }
    
    const newProduct = {
      id: parseInt(generateId()),
      name,
      price: parseFloat(price),
      originalPrice: parseFloat(originalPrice) || parseFloat(price),
      condition,
      stock: parseInt(stock),
      category: category.toLowerCase(),
      description: description || '',
      images: images || [],
      created_at: new Date().toISOString()
    };
    
    products.push(newProduct);
    
    res.status(201).json({
      success: true,
      message: 'Produk berhasil ditambahkan',
      data: newProduct
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menambahkan produk'
    });
  }
});

// Update Product (Admin)
app.put('/api/admin/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;
    
    const productIndex = products.findIndex(p => p.id === parseInt(id));
    
    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan'
      });
    }
    
    // Update allowed fields
    const allowedFields = ['name', 'price', 'originalPrice', 'condition', 'stock', 'category', 'description', 'images'];
    
    for (const field of allowedFields) {
      if (updateData[field] !== undefined) {
        if (field === 'price' || field === 'originalPrice') {
          products[productIndex][field] = parseFloat(updateData[field]);
        } else if (field === 'stock') {
          products[productIndex][field] = parseInt(updateData[field]);
        } else if (field === 'category') {
          products[productIndex][field] = updateData[field].toLowerCase();
        } else {
          products[productIndex][field] = updateData[field];
        }
      }
    }
    
    products[productIndex].updated_at = new Date().toISOString();
    
    res.json({
      success: true,
      message: 'Produk berhasil diperbarui',
      data: products[productIndex]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat memperbarui produk'
    });
  }
});

// Delete Product (Admin)
app.delete('/api/admin/products/:id', (req, res) => {
  try {
    const { id } = req.params;
    const productIndex = products.findIndex(p => p.id === parseInt(id));
    
    if (productIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Produk tidak ditemukan'
      });
    }
    
    const deletedProduct = products.splice(productIndex, 1)[0];
    
    res.json({
      success: true,
      message: 'Produk berhasil dihapus',
      data: deletedProduct
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat menghapus produk'
    });
  }
});

// ===================
// UTILITY ENDPOINTS
// ===================

// Health Check
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString()
  });
});

// Get Statistics (Admin)
app.get('/api/admin/statistics', (req, res) => {
  try {
    const stats = {
      total_users: users.length,
      total_products: products.length,
      total_transactions: transactions.length,
      total_revenue: transactions
        .filter(t => t.status === 'paid' || t.status === 'delivered')
        .reduce((sum, t) => sum + t.total_amount, 0),
      pending_orders: transactions.filter(t => t.status === 'pending').length,
      completed_orders: transactions.filter(t => t.status === 'delivered').length,
      products_by_category: products.reduce((acc, p) => {
        acc[p.category] = (acc[p.category] || 0) + 1;
        return acc;
      }, {}),
      low_stock_products: products.filter(p => p.stock <= 2).length
    };
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil statistik'
    });
  }
});

// Search Products
app.get('/api/search', (req, res) => {
  try {
    const { q, category, min_price, max_price, condition } = req.query;
    
    if (!q) {
      return res.status(400).json({
        success: false,
        message: 'Query pencarian tidak boleh kosong'
      });
    }
    
    let results = products.filter(p => 
      p.name.toLowerCase().includes(q.toLowerCase()) ||
      (p.description && p.description.toLowerCase().includes(q.toLowerCase()))
    );
    
    if (category) {
      results = results.filter(p => p.category === category.toLowerCase());
    }
    
    if (min_price) {
      results = results.filter(p => p.price >= parseFloat(min_price));
    }
    
    if (max_price) {
      results = results.filter(p => p.price <= parseFloat(max_price));
    }
    
    if (condition) {
      results = results.filter(p => p.condition.toLowerCase() === condition.toLowerCase());
    }
    
    res.json({
      success: true,
      data: results,
      total: results.length,
      query: q
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat melakukan pencarian'
    });
  }
});

// Get Categories
app.get('/api/categories', (req, res) => {
  try {
    const categories = [...new Set(products.map(p => p.category))];
    const categoriesWithCount = categories.map(cat => ({
      name: cat,
      count: products.filter(p => p.category === cat).length
    }));
    
    res.json({
      success: true,
      data: categoriesWithCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Terjadi kesalahan saat mengambil kategori'
    });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: 'Terjadi kesalahan pada server',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint tidak ditemukan'
  });
});

// Start server
app.listen(port, () => {
  console.log(`Berka Digital API Server running on port ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});

module.exports = app;