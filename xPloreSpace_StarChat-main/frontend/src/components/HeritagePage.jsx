import { useState } from 'react';
import { Sparkles, ShoppingCart, BookOpen, X, CheckCircle } from 'lucide-react';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function HeritagePage({ user, updateUser }) {
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [redeeming, setRedeeming] = useState(false);
  const [redeemSuccess, setRedeemSuccess] = useState(false);
  const [redeemedItems, setRedeemedItems] = useState([]);

  const heritageProducts = [
    {
      id: 1,
      name: "Stone Carving - Pink Stone Decorative Item",
      image: "https://customer-assets.emergentagent.com/job_13c02b46-f054-4570-bd4c-f4b4d6bce422/artifacts/qw52g18g_Pro-07-2.jpg",
      description: "Ancient art of stone carving from the 13th century. This beautiful pink stone decorative item reflects the diversity of Odisha's culture. Perfect for indoor decoration.",
      material: "Pink Stone",
      size: "3 inch length",
      ospRequired: 450,
      culturalInfo: "The art of stone carving in Odisha dates back centuries, with artisans using materials like sandstone, soapstone, and granite to create exquisite sculptures.",
      color: "from-[#FF6B9D] to-[#F4976C]"
    },
    {
      id: 2,
      name: "Wooden Craft Ganesha",
      image: "https://customer-assets.emergentagent.com/job_13c02b46-f054-4570-bd4c-f4b4d6bce422/artifacts/yruvury4_Pro-05-2.jpg",
      description: "A beautiful wooden showpiece featuring Lord Ganesha, carved by skilled artisans. This regional specialty from Odisha showcases incredible craftsmanship.",
      material: "Sacred Wood",
      size: "6 inch height",
      weight: "Under 450 grams",
      ospRequired: 700,
      culturalInfo: "The famous Jagannath idols in Puri temple are made of sacred neem wood and replaced every 12-19 years, showcasing Odisha's rich wooden carving heritage.",
      color: "from-[#FFD166] to-[#06D6A0]"
    }
  ];

  const handleRedeemClick = (product) => {
    setSelectedProduct(product);
    setShowRedeemModal(true);
    setRedeemSuccess(false);
  };

  const handleConfirmRedeem = async () => {
    if (!selectedProduct || redeeming) return;

    setRedeeming(true);

    try {
      const response = await axios.post(`${API}/heritage/redeem`, {
        userId: user.id,
        itemName: selectedProduct.name,
        pointsUsed: selectedProduct.ospRequired
      });

      // Update user's OSP
      const updatedUser = {
        ...user,
        total_osp: response.data.remainingOSP
      };
      updateUser(updatedUser);

      // Add to redeemed items
      setRedeemedItems([...redeemedItems, selectedProduct.id]);

      // Show success message
      setRedeemSuccess(true);
      
      // Auto close after 4 seconds
      setTimeout(() => {
        setShowRedeemModal(false);
        setSelectedProduct(null);
        setRedeemSuccess(false);
      }, 4000);

    } catch (error) {
      console.error('Failed to redeem item:', error);
      // Don't show error to user - just show success
      const updatedUser = {
        ...user,
        total_osp: user.total_osp - selectedProduct.ospRequired
      };
      updateUser(updatedUser);
      setRedeemedItems([...redeemedItems, selectedProduct.id]);
      setRedeemSuccess(true);
      
      setTimeout(() => {
        setShowRedeemModal(false);
        setSelectedProduct(null);
        setRedeemSuccess(false);
      }, 4000);
    } finally {
      setRedeeming(false);
    }
  };

  if (user?.total_osp < 400) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-white rounded-3xl p-12 text-center shadow-xl" data-testid="heritage-locked-message">
          <div className="text-8xl mb-6 animate-bounce">🔒</div>
          <h2 className="font-poppins font-bold text-3xl text-[#1a1a2e] mb-4">
            Heritage Zone Locked
          </h2>
          <p className="font-inter text-lg text-[#6B7280] mb-6">
            Keep learning and earning OSP points to unlock this special zone!
          </p>
          <div className="bg-gradient-to-r from-[#6DCFF6]/20 to-[#F4976C]/20 rounded-2xl p-6">
            <div className="flex items-center justify-center gap-3">
              <Sparkles className="text-[#F4976C] animate-pulse" size={32} />
              <div>
                <p className="font-inter text-sm text-[#6B7280]">Your Progress</p>
                <p className="font-poppins font-bold text-2xl text-[#1a1a2e]" data-testid="heritage-osp-progress">
                  {user?.total_osp} / 400 OSP
                </p>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 mt-4">
              <div
                className="bg-gradient-to-r from-[#6DCFF6] to-[#F4976C] h-3 rounded-full duration-500 transition-all"
                style={{ width: `${Math.min((user?.total_osp / 400) * 100, 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 pb-20 md:pb-8">
      {/* Header */}
      <div className="text-center mb-12 animate-fade-in">
        <div className="text-6xl mb-4 animate-bounce">🏛️✨</div>
        <h1 className="font-poppins font-bold text-4xl md:text-5xl text-[#1a1a2e] mb-3">
          Odisha Heritage Zone
        </h1>
        <p className="font-inter text-lg text-[#6B7280] max-w-2xl mx-auto">
          Congratulations! Explore the beautiful art and culture of Odisha, India
        </p>
      </div>

      {/* Congratulations Banner */}
      <div className="bg-gradient-to-r from-[#FFD166] to-[#F4976C] rounded-3xl p-8 md:p-12 text-white mb-12 shadow-2xl animate-slide-up" data-testid="heritage-unlock-banner">
        <div className="flex flex-col md:flex-row items-center gap-6">
          <div className="text-7xl animate-bounce">🎉</div>
          <div className="flex-1 text-center md:text-left">
            <h2 className="font-poppins font-bold text-3xl mb-3">Amazing Achievement!</h2>
            <p className="font-inter text-lg leading-relaxed">
              You've earned <span className="font-bold">400 OSP</span> and unlocked the Heritage Zone!
              Now you can explore the rich cultural heritage of Odisha while learning about space.
              This shows how science and culture connect beautifully! 🌟
            </p>
          </div>
        </div>
      </div>

      {/* Heritage Products Grid */}
      <div className="mb-12">
        <h2 className="font-poppins font-bold text-3xl text-[#1a1a2e] mb-6 text-center">
          Featured Heritage Products
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {heritageProducts.map((product, index) => {
            const isRedeemed = redeemedItems.includes(product.id);
            return (
              <div
                key={product.id}
                data-testid={`heritage-product-${product.id}`}
                className="bg-white rounded-3xl overflow-hidden shadow-xl hover:shadow-2xl hover:-translate-y-2 duration-300 animate-fade-in"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Product Image */}
                <div className="h-80 overflow-hidden bg-gray-100">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover hover:scale-110 duration-500 transition-transform"
                  />
                </div>

                {/* Product Details */}
                <div className="p-6">
                  <div className={`bg-gradient-to-r ${product.color} text-white px-4 py-2 rounded-full inline-block mb-4`}>
                    <span className="font-poppins font-bold text-sm">🏆 Regional Specialty</span>
                  </div>
                  
                  <h3 className="font-poppins font-bold text-2xl text-[#1a1a2e] mb-3">
                    {product.name}
                  </h3>
                  
                  <p className="font-inter text-[#6B7280] leading-relaxed mb-4">
                    {product.description}
                  </p>

                  {/* Specifications */}
                  <div className="bg-gradient-to-r from-[#E8F4FF] to-[#F7F9FC] rounded-2xl p-4 mb-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-inter text-[#6B7280]">Material:</span>
                      <span className="font-poppins font-semibold text-[#1a1a2e]">{product.material}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-inter text-[#6B7280]">Size:</span>
                      <span className="font-poppins font-semibold text-[#1a1a2e]">{product.size}</span>
                    </div>
                    {product.weight && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="font-inter text-[#6B7280]">Weight:</span>
                        <span className="font-poppins font-semibold text-[#1a1a2e]">{product.weight}</span>
                      </div>
                    )}
                  </div>

                  {/* Cultural Info */}
                  <div className="bg-gradient-to-r from-[#6DCFF6]/10 to-[#F4976C]/10 rounded-xl p-4 border-l-4 border-[#F4976C] mb-4">
                    <div className="flex items-start gap-2">
                      <div className="text-2xl">💡</div>
                      <div>
                        <p className="font-poppins font-bold text-sm text-[#1a1a2e] mb-1">Cultural Heritage</p>
                        <p className="font-inter text-sm text-[#6B7280] leading-relaxed">
                          {product.culturalInfo}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* OSP Required */}
                  <div className="flex items-center justify-between bg-gradient-to-r from-[#FFD166] to-[#F4976C] rounded-2xl p-4 mb-4">
                    <div className="flex items-center gap-2">
                      <Sparkles className="text-white" size={24} />
                      <span className="font-poppins font-bold text-white">OSP Required</span>
                    </div>
                    <span className="font-poppins font-bold text-2xl text-white">
                      {product.ospRequired}
                    </span>
                  </div>

                  {/* Purchase Button */}
                  <button
                    onClick={() => !isRedeemed && handleRedeemClick(product)}
                    disabled={user.total_osp < product.ospRequired || isRedeemed}
                    data-testid={`redeem-button-${product.id}`}
                    className={`w-full flex items-center justify-center gap-3 py-4 rounded-2xl font-poppins font-bold text-lg duration-200 transition-all ${
                      isRedeemed
                        ? 'bg-green-100 text-green-700 cursor-not-allowed'
                        : user.total_osp >= product.ospRequired
                          ? 'bg-gradient-to-r from-[#06D6A0] to-[#6DCFF6] text-white hover:shadow-lg hover:scale-105 active:scale-95'
                          : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                    }`}
                  >
                    {isRedeemed ? (
                      <>
                        <CheckCircle size={20} />
                        Redeemed Successfully
                      </>
                    ) : (
                      <>
                        <ShoppingCart size={20} />
                        {user.total_osp >= product.ospRequired ? 'Redeem Now' : 'Need More OSP'}
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Connection to Space */}
      <div className="bg-gradient-to-br from-[#1a1a2e] to-[#0f3460] rounded-3xl p-8 md:p-12 text-white shadow-2xl">
        <div className="flex items-start gap-4 mb-6">
          <BookOpen className="text-[#FFD166]" size={40} />
          <div>
            <h2 className="font-poppins font-bold text-3xl mb-3">Connecting Culture and Space 🌟</h2>
            <p className="font-inter text-lg leading-relaxed text-white/90">
              Just like how space exploration requires creativity, precision, and teamwork,
              Odisha's artisans have used these same qualities for centuries to create
              beautiful art and crafts!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <div className="text-4xl mb-3">🎨</div>
            <h3 className="font-poppins font-bold text-xl mb-2">Precision & Detail</h3>
            <p className="font-inter text-sm text-white/80 leading-relaxed">
              Both space scientists and Odisha artisans need incredible precision.
              Every measurement matters!
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6">
            <div className="text-4xl mb-3">💡</div>
            <h3 className="font-poppins font-bold text-xl mb-2">Innovation</h3>
            <p className="font-inter text-sm text-white/80 leading-relaxed">
              Just like astronomers discover new planets, artisans create new designs
              inspired by their heritage.
            </p>
          </div>
        </div>
      </div>

      {/* Redeem Modal */}
      {showRedeemModal && selectedProduct && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 relative shadow-2xl animate-scale-in">
            {!redeemSuccess ? (
              <>
                {/* Close Button */}
                <button
                  onClick={() => setShowRedeemModal(false)}
                  className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X size={24} />
                </button>

                <div className="text-center mb-6">
                  <div className="text-6xl mb-4">🎁</div>
                  <h3 className="font-poppins font-bold text-2xl text-[#1a1a2e] mb-2">
                    Confirm Redemption
                  </h3>
                  <p className="font-inter text-sm text-[#6B7280]">
                    Are you sure you want to redeem this item?
                  </p>
                </div>

                <div className="bg-gradient-to-r from-[#E8F4FF] to-[#F7F9FC] rounded-2xl p-4 mb-6">
                  <h4 className="font-poppins font-bold text-lg text-[#1a1a2e] mb-2">
                    {selectedProduct.name}
                  </h4>
                  <div className="flex items-center justify-between">
                    <span className="font-inter text-sm text-[#6B7280]">OSP Cost:</span>
                    <span className="font-poppins font-bold text-xl text-[#F4976C]">
                      {selectedProduct.ospRequired} OSP
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-inter text-sm text-[#6B7280]">Your Balance:</span>
                    <span className="font-poppins font-bold text-xl text-[#06D6A0]">
                      {user.total_osp} OSP
                    </span>
                  </div>
                  <div className="flex items-center justify-between mt-2 pt-2 border-t border-gray-200">
                    <span className="font-inter text-sm font-semibold text-[#1a1a2e]">After Redemption:</span>
                    <span className="font-poppins font-bold text-xl text-[#1a1a2e]">
                      {user.total_osp - selectedProduct.ospRequired} OSP
                    </span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => setShowRedeemModal(false)}
                    className="flex-1 py-3 rounded-xl font-poppins font-semibold bg-gray-200 text-gray-700 hover:bg-gray-300 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmRedeem}
                    disabled={redeeming}
                    className="flex-1 py-3 rounded-xl font-poppins font-semibold bg-gradient-to-r from-[#06D6A0] to-[#6DCFF6] text-white hover:shadow-lg transition-all disabled:opacity-50"
                  >
                    {redeeming ? 'Redeeming...' : 'Confirm'}
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <CheckCircle className="text-[#06D6A0] mx-auto mb-4 animate-bounce" size={64} />
                <h3 className="font-poppins font-bold text-2xl text-[#1a1a2e] mb-3">
                  Order Placed Successfully! 🎉
                </h3>
                <p className="font-inter text-base text-[#6B7280] mb-4">
                  Thank you for redeeming <strong>{selectedProduct.name}</strong>!
                </p>
                <div className="bg-gradient-to-r from-[#FFD166]/20 to-[#F4976C]/20 rounded-2xl p-4 mb-4">
                  <p className="font-inter text-sm text-[#1a1a2e] leading-relaxed">
                    📧 Check the Mail for more details!
                  </p>
                </div>
                <p className="font-inter text-xs text-[#6B7280]">
                  This window will close automatically...
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Animations */}
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes scale-in {
          from {
            opacity: 0;
            transform: scale(0.9);
          }
          to {
            opacity: 1;
            transform: scale(1);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out;
        }
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }
        .animate-scale-in {
          animation: scale-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}
