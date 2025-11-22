import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { FaHeart, FaShare, FaFacebook, FaPhone } from 'react-icons/fa'
import { API_BASE_URL } from '../config'
import { useContact } from '../context/ContactContext'
import { getFacebookAvatar, getZaloAvatar, getFacebookMessengerLink, getZaloChatLink } from '../utils/socialUtils'
import './Gallery.css'

const Gallery = () => {
  const [gallery, setGallery] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedItem, setSelectedItem] = useState(null)
  const [adminInfo, setAdminInfo] = useState(null)
  const [loading, setLoading] = useState(true)
  const { openContact } = useContact()

  const categories = [
    { value: 'all', label: 'Tất cả' },
    { value: 'traditional', label: 'Truyền thống' },
    { value: 'realism', label: 'Chân thực' },
    { value: 'geometric', label: 'Hình học' },
    { value: 'watercolor', label: 'Màu nước' },
    { value: 'minimalist', label: 'Tối giản' },
    { value: 'other', label: 'Khác' }
  ]

  useEffect(() => {
    fetchGallery()
    fetchAdminInfo()
  }, [selectedCategory])

  const fetchGallery = async () => {
    try {
      const url = selectedCategory === 'all' 
        ? '/api/gallery' 
        : `/api/gallery?category=${selectedCategory}`
      const response = await axios.get(url)
      setGallery(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching gallery:', error)
      setLoading(false)
    }
  }

  const fetchAdminInfo = async () => {
    try {
      const response = await axios.get('/api/admin/info')
      setAdminInfo(response.data)
    } catch (error) {
      console.error('Error fetching admin info:', error)
    }
  }

  const handleLike = async (itemId) => {
    try {
      await axios.post(`/api/gallery/${itemId}/like`)
      setGallery(gallery.map(item => 
        item._id === itemId ? { ...item, likes: item.likes + 1 } : item
      ))
    } catch (error) {
      console.error('Error liking item:', error)
    }
  }

  const handleShare = (item) => {
    setSelectedItem(item)
  }

  const shareToZalo = (item) => {
    if (!adminInfo?.zalo) {
      alert('Chưa có thông tin Zalo. Vui lòng liên hệ admin.')
      return
    }
    const priceStr = item.price && item.price > 0 
      ? formatPrice(item.price) 
      : 'Liên hệ'
    const imageUrl = item.imageUrl.startsWith('http') ? item.imageUrl : window.location.origin + item.imageUrl
    const message = encodeURIComponent(
      `Xin chào! Tôi quan tâm đến mẫu xăm: ${item.title}\n` +
      `Mô tả: ${item.description || 'Không có mô tả'}\n` +
      `Giá tham khảo: ${priceStr}\n` +
      `Link ảnh: ${imageUrl}\n` +
      `Vui lòng tư vấn thêm cho tôi nhé!`
    )
    const zaloLink = getZaloChatLink(adminInfo.zalo)
    window.open(`${zaloLink}?text=${message}`, '_blank')
    setSelectedItem(null)
  }

  const shareToFacebook = (item) => {
    if (!adminInfo?.facebook) {
      alert('Chưa có thông tin Facebook. Vui lòng liên hệ admin.')
      return
    }
    const imageUrl = item.imageUrl.startsWith('http') ? item.imageUrl : window.location.origin + item.imageUrl
    const url = encodeURIComponent(imageUrl)
    const text = encodeURIComponent(
      `Tôi quan tâm đến mẫu xăm: ${item.title}\n${item.description || ''}`
    )
    // Sử dụng Facebook share với image
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${text}`, '_blank')
    setSelectedItem(null)
  }

  // Format price to hide last digits (e.g., 2000000 -> 2xxx)
  const formatPrice = (price) => {
    if (!price || price === 0) return 'Liên hệ'
    
    const priceStr = price.toString()
    if (priceStr.length <= 3) {
      return price.toLocaleString('vi-VN') + ' VNĐ'
    }
    
    // Get first digit(s) and replace rest with 'x'
    const firstPart = priceStr.slice(0, -3) // Remove last 3 digits
    const formatted = firstPart + 'xxx'
    
    // Add thousand separators if needed
    if (firstPart.length > 3) {
      return formatted.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' VNĐ'
    }
    
    return formatted + ' VNĐ'
  }

  if (loading) {
    return (
      <div className="gallery-loading">
        <div className="spinner"></div>
        <p>Đang tải mẫu xăm...</p>
      </div>
    )
  }

  return (
    <div className="gallery-page">
      <div className="gallery-header">
        <h1>Bộ sưu tập mẫu xăm</h1>
        <p>Chọn mẫu bạn yêu thích và liên hệ với chúng tôi</p>
      </div>

      <div className="category-filter">
        {categories.map(cat => (
          <button
            key={cat.value}
            className={`category-btn ${selectedCategory === cat.value ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat.value)}
          >
            {cat.label}
          </button>
        ))}
      </div>

      <div className="gallery-grid">
        {gallery.map((item, index) => (
          <motion.div
            key={item._id}
            className="gallery-item"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            whileHover={{ scale: 1.05 }}
          >
            <div className="gallery-image-container">
              <img
                src={item.imageUrl.startsWith('http') ? item.imageUrl : `${API_BASE_URL}${item.imageUrl}`}
                alt={item.title}
                className="gallery-image"
                onClick={() => openContact(item)}
              />
              <div className="gallery-overlay">
                <div className="gallery-actions">
                  <button
                    className="gallery-action-btn"
                    onClick={() => handleLike(item._id)}
                    title="Thích"
                  >
                    <FaHeart />
                    <span>{item.likes}</span>
                  </button>
                  <button
                    className="gallery-action-btn"
                    onClick={() => handleShare(item)}
                    title="Chia sẻ"
                  >
                    <FaShare />
                  </button>
                  <button
                    className="gallery-action-btn contact-btn"
                    onClick={() => {
                      openContact(item)
                    }}
                    title="Liên hệ tư vấn"
                  >
                    <FaPhone />
                  </button>
                </div>
              </div>
            </div>
            <div className="gallery-info">
              <h3>{item.title}</h3>
              {item.description && <p>{item.description}</p>}
              {item.price > 0 && (
                <p className="gallery-price">
                  {formatPrice(item.price)}
                </p>
              )}
            </div>
          </motion.div>
        ))}
      </div>

      {gallery.length === 0 && (
        <div className="gallery-empty">
          <p>Chưa có mẫu xăm nào. Admin hãy upload mẫu nhé!</p>
        </div>
      )}

      {selectedItem && (
        <div className="share-modal" onClick={() => setSelectedItem(null)}>
          <motion.div
            className="share-modal-content"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2>Chia sẻ mẫu xăm</h2>
            
            <div className="share-image-preview">
              <img
                src={selectedItem.imageUrl.startsWith('http') ? selectedItem.imageUrl : `${API_BASE_URL}${selectedItem.imageUrl}`}
                alt={selectedItem.title}
                className="share-preview-img"
              />
              <div className="share-image-info">
                <h3>{selectedItem.title}</h3>
                {selectedItem.description && (
                  <p>{selectedItem.description}</p>
                )}
                {selectedItem.price > 0 && (
                  <p className="share-price">Giá: {formatPrice(selectedItem.price)}</p>
                )}
              </div>
            </div>

            <p className="share-instruction">Chọn cách bạn muốn chia sẻ:</p>

            <div className="share-options">
              {adminInfo?.zalo ? (
                <button
                  className="share-option-btn zalo-btn"
                  onClick={() => shareToZalo(selectedItem)}
                >
                  <div className="share-avatar">
                    {getZaloAvatar(adminInfo.zalo) ? (
                      <img 
                        src={getZaloAvatar(adminInfo.zalo)} 
                        alt="Zalo" 
                        className="avatar-img"
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'block'
                        }}
                      />
                    ) : null}
                    <FaPhone className="avatar-icon" style={{ display: getZaloAvatar(adminInfo.zalo) ? 'none' : 'block' }} />
                  </div>
                  <div>
                    <strong>Chia sẻ qua Zalo</strong>
                    <span>{adminInfo.zalo}</span>
                  </div>
                </button>
              ) : (
                <div className="share-option-disabled">
                  <FaPhone />
                  <div>
                    <strong>Zalo</strong>
                    <span>Chưa cấu hình</span>
                  </div>
                </div>
              )}
              
              {adminInfo?.facebook ? (
                <button
                  className="share-option-btn facebook-btn"
                  onClick={() => shareToFacebook(selectedItem)}
                >
                  <div className="share-avatar">
                    {getFacebookAvatar(adminInfo.facebook, adminInfo.facebookPageId) ? (
                      <img 
                        src={getFacebookAvatar(adminInfo.facebook, adminInfo.facebookPageId)} 
                        alt="Facebook" 
                        className="avatar-img"
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'block'
                        }}
                      />
                    ) : null}
                    <FaFacebook className="avatar-icon" style={{ display: getFacebookAvatar(adminInfo.facebook, adminInfo.facebookPageId) ? 'none' : 'block' }} />
                  </div>
                  <div>
                    <strong>Chia sẻ qua Facebook</strong>
                    <span>Nhắn tin</span>
                  </div>
                </button>
              ) : (
                <div className="share-option-disabled">
                  <FaFacebook />
                  <div>
                    <strong>Facebook</strong>
                    <span>Chưa cấu hình</span>
                  </div>
                </div>
              )}
            </div>
            <button
              className="close-modal-btn"
              onClick={() => setSelectedItem(null)}
            >
              Đóng
            </button>
          </motion.div>
        </div>
      )}

    </div>
  )
}

export default Gallery

