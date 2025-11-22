import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FaPhone, FaFacebook, FaTimes, FaImage, FaPaperPlane } from 'react-icons/fa'
import axios from 'axios'
import { useContact } from '../context/ContactContext'
import { API_BASE_URL } from '../config'
import { getFacebookAvatar, getZaloAvatar, getFacebookMessengerLink, getZaloChatLink } from '../utils/socialUtils'
import './ContactButton.css'

const ContactButton = () => {
  const { selectedImage, isContactOpen, openContact, closeContact } = useContact()
  const [adminInfo, setAdminInfo] = useState(null)
  const [showImageUpload, setShowImageUpload] = useState(false)
  const [uploadedImage, setUploadedImage] = useState(null)

  useEffect(() => {
    fetchAdminInfo()
  }, [])

  const fetchAdminInfo = async () => {
    try {
      const response = await axios.get('/api/admin/info')
      setAdminInfo(response.data)
    } catch (error) {
      console.error('Error fetching admin info:', error)
    }
  }

  const handleZaloContact = (imageUrl = null) => {
    if (!adminInfo?.zalo) return
    
    const zaloLink = getZaloChatLink(adminInfo.zalo)
    let message = 'Xin chào! Tôi muốn được tư vấn về dịch vụ xăm.'
    
    if (imageUrl && typeof imageUrl === 'string' && imageUrl.startsWith('http')) {
      message += `\n\nTôi quan tâm đến mẫu này: ${imageUrl}`
    } else if (selectedImage) {
      message += `\n\nTôi quan tâm đến mẫu: ${selectedImage.title || 'Mẫu xăm'}`
      if (selectedImage.description) {
        message += `\n${selectedImage.description}`
      }
      if (selectedImage.imageUrl) {
        const fullImageUrl = selectedImage.imageUrl.startsWith('http') 
          ? selectedImage.imageUrl 
          : `${window.location.origin}${selectedImage.imageUrl}`
        message += `\nLink ảnh: ${fullImageUrl}`
      }
      if (selectedImage.price && selectedImage.price > 0) {
        const priceStr = selectedImage.price.toString()
        const firstPart = priceStr.length > 3 ? priceStr.slice(0, -3) + 'xxx' : priceStr
        message += `\nGiá tham khảo: ${firstPart} VNĐ`
      }
    }
    
    const encodedMessage = encodeURIComponent(message)
    window.open(`${zaloLink}?text=${encodedMessage}`, '_blank')
    closeContact()
  }

  const handleFacebookContact = (imageUrl = null) => {
    if (!adminInfo?.facebook) return
    
    // Use messenger link if available, otherwise use share
    const messengerLink = getFacebookMessengerLink(adminInfo.facebook, adminInfo.facebookPageId)
    
    if (messengerLink && messengerLink.includes('m.me')) {
      // Direct messenger link
      window.open(messengerLink, '_blank')
    } else {
      // Fallback to share
      const url = encodeURIComponent(window.location.href)
      let text = 'Xin chào! Tôi muốn được tư vấn về dịch vụ xăm.'
      
      if (imageUrl && typeof imageUrl === 'string' && imageUrl.startsWith('http')) {
        text += ` Tôi quan tâm đến mẫu này: ${imageUrl}`
      } else if (selectedImage) {
        text += ` Tôi quan tâm đến mẫu: ${selectedImage.title || 'Mẫu xăm'}`
        if (selectedImage.description) {
          text += ` - ${selectedImage.description}`
        }
        if (selectedImage.imageUrl) {
          const fullImageUrl = selectedImage.imageUrl.startsWith('http') 
            ? selectedImage.imageUrl 
            : `${window.location.origin}${selectedImage.imageUrl}`
          text += ` Link: ${fullImageUrl}`
        }
      }
      
      const encodedText = encodeURIComponent(text)
      window.open(`https://www.facebook.com/sharer/sharer.php?u=${url}&quote=${encodedText}`, '_blank')
    }
    
    closeContact()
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

  const handleImageUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setUploadedImage(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSendWithImage = (method) => {
    if (uploadedImage) {
      // Tạo message với image data URL
      const message = `Xin chào! Tôi muốn được tư vấn về mẫu xăm này.\n\n[Đã đính kèm ảnh]`
      
      if (method === 'zalo') {
        handleZaloContact(uploadedImage)
      } else {
        handleFacebookContact(uploadedImage)
      }
      
      // Note: Zalo và Facebook không hỗ trợ gửi ảnh trực tiếp qua URL
      // Có thể cần upload ảnh lên server trước, hoặc hướng dẫn user gửi ảnh sau khi mở chat
      alert('Vui lòng gửi ảnh trực tiếp trong cuộc trò chuyện sau khi mở liên hệ.')
    }
  }

  return (
    <>
      {/* Floating Contact Button */}
      <motion.button
        className="contact-floating-btn"
        onClick={() => openContact(null)}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <FaPhone />
        <span>Liên hệ</span>
      </motion.button>

      {/* Contact Modal */}
      <AnimatePresence>
        {isContactOpen && (
          <div className="contact-modal-overlay" onClick={closeContact}>
            <motion.div
              className="contact-modal"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={(e) => e.stopPropagation()}
            >
              <button className="contact-modal-close" onClick={closeContact}>
                <FaTimes />
              </button>

              <h2>
                {selectedImage ? 'Liên hệ về mẫu xăm' : 'Chọn cách liên hệ'}
              </h2>
              
              <p className="contact-instruction">
                {selectedImage ? 'Chọn cách bạn muốn liên hệ để được tư vấn:' : 'Chọn cách bạn muốn liên hệ:'}
              </p>

              {selectedImage && (
                <div className="selected-image-info">
                  <img 
                    src={selectedImage.imageUrl?.startsWith('http') ? selectedImage.imageUrl : `${API_BASE_URL}${selectedImage.imageUrl}`}
                    alt={selectedImage.title}
                    className="selected-image-preview"
                  />
                  <div className="selected-image-details">
                    <h3>{selectedImage.title}</h3>
                    {selectedImage.description && (
                      <p>{selectedImage.description}</p>
                    )}
                    {selectedImage.price && selectedImage.price > 0 && (
                      <p className="selected-image-price">
                        Giá tham khảo: {formatPrice(selectedImage.price)}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {!showImageUpload ? (
                <>
                  <div className="contact-options">
                    {adminInfo?.zalo ? (
                      <button
                        className="contact-option-btn zalo-btn"
                        onClick={() => {
                          if (selectedImage) {
                            handleZaloContact(selectedImage.imageUrl)
                          } else {
                            handleZaloContact()
                          }
                        }}
                      >
                        <div className="contact-avatar">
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
                          <strong>Liên hệ qua Zalo</strong>
                          <span>{adminInfo.zalo}</span>
                        </div>
                      </button>
                    ) : (
                      <div className="contact-option-disabled">
                        <FaPhone />
                        <div>
                          <strong>Zalo</strong>
                          <span>Chưa cấu hình</span>
                        </div>
                      </div>
                    )}

                    {adminInfo?.facebook ? (
                      <button
                        className="contact-option-btn facebook-btn"
                        onClick={() => {
                          if (selectedImage) {
                            handleFacebookContact(selectedImage.imageUrl)
                          } else {
                            handleFacebookContact()
                          }
                        }}
                      >
                        <div className="contact-avatar">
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
                          <strong>Liên hệ qua Facebook</strong>
                          <span>Nhắn tin</span>
                        </div>
                      </button>
                    ) : (
                      <div className="contact-option-disabled">
                        <FaFacebook />
                        <div>
                          <strong>Facebook</strong>
                          <span>Chưa cấu hình</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {!selectedImage && (
                    <button
                      className="contact-upload-btn"
                      onClick={() => setShowImageUpload(true)}
                    >
                      <FaImage /> Gửi ảnh để tư vấn
                    </button>
                  )}
                </>
              ) : (
                <div className="contact-upload-section">
                  <h3>Gửi ảnh để được tư vấn</h3>
                  
                  <div className="image-upload-area">
                    <input
                      type="file"
                      id="contact-image-upload"
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                    <label htmlFor="contact-image-upload" className="image-upload-label">
                      {uploadedImage ? (
                        <img src={uploadedImage} alt="Uploaded" className="uploaded-preview" />
                      ) : (
                        <>
                          <FaImage />
                          <span>Chọn ảnh</span>
                        </>
                      )}
                    </label>
                  </div>

                  {uploadedImage && (
                    <div className="contact-options">
                      {adminInfo?.zalo && (
                        <button
                          className="contact-option-btn zalo-btn"
                          onClick={() => handleSendWithImage('zalo')}
                        >
                          <FaPaperPlane />
                          <div>
                            <strong>Gửi qua Zalo</strong>
                          </div>
                        </button>
                      )}

                      {adminInfo?.facebook && (
                        <button
                          className="contact-option-btn facebook-btn"
                          onClick={() => handleSendWithImage('facebook')}
                        >
                          <FaPaperPlane />
                          <div>
                            <strong>Gửi qua Facebook</strong>
                          </div>
                        </button>
                      )}
                    </div>
                  )}

                  <button
                    className="contact-back-btn"
                    onClick={() => {
                      setShowImageUpload(false)
                      setUploadedImage(null)
                    }}
                  >
                    Quay lại
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}

export default ContactButton

