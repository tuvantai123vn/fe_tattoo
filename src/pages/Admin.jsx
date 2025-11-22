import React, { useState, useEffect } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { FaUpload, FaVideo, FaImage, FaSignInAlt, FaSignOutAlt, FaSpinner } from 'react-icons/fa'
import { ToastContainer } from '../components/Toast'
import { useToast } from '../hooks/useToast'
import './Admin.css'

const Admin = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [token, setToken] = useState(localStorage.getItem('adminToken'))
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [adminInfo, setAdminInfo] = useState(null)
  const [loading, setLoading] = useState(false)
  const [uploadingVideo, setUploadingVideo] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const { toasts, addToast, removeToast } = useToast()
  
  // Video upload
  const [videoTitle, setVideoTitle] = useState('')
  const [videoDescription, setVideoDescription] = useState('')
  const [videoFile, setVideoFile] = useState(null)
  
  // Gallery upload
  const [galleryTitle, setGalleryTitle] = useState('')
  const [galleryDescription, setGalleryDescription] = useState('')
  const [galleryCategory, setGalleryCategory] = useState('other')
  const [galleryPrice, setGalleryPrice] = useState('')
  const [galleryFile, setGalleryFile] = useState(null)

  useEffect(() => {
    if (token) {
      checkAuth()
      fetchAdminInfo()
    }
  }, [token])

  const checkAuth = () => {
    setIsLoggedIn(!!token)
  }

  const fetchAdminInfo = async () => {
    try {
      const response = await axios.get('/api/admin/info')
      setAdminInfo(response.data)
    } catch (error) {
      console.error('Error fetching admin info:', error)
    }
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const response = await axios.post('/api/admin/login', {
        username,
        password
      })
      localStorage.setItem('adminToken', response.data.token)
      setToken(response.data.token)
      setIsLoggedIn(true)
      setAdminInfo(response.data.admin)
      setUsername('')
      setPassword('')
      addToast('Đăng nhập thành công!', 'success')
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || 'Đăng nhập thất bại'
      addToast(errorMessage === 'Invalid credentials' ? 'Sai tên đăng nhập hoặc mật khẩu!' : errorMessage, 'error')
      console.error('Login error:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    setToken(null)
    setIsLoggedIn(false)
    setAdminInfo(null)
  }

  const handleVideoUpload = async (e) => {
    e.preventDefault()
    if (!videoFile) {
      addToast('Vui lòng chọn file video', 'warning')
      return
    }

    setUploadingVideo(true)
    const formData = new FormData()
    formData.append('video', videoFile)
    formData.append('title', videoTitle)
    formData.append('description', videoDescription)

    try {
      await axios.post('/api/videos', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      addToast('Upload video thành công!', 'success')
      setVideoTitle('')
      setVideoDescription('')
      setVideoFile(null)
      document.getElementById('video-file').value = ''
    } catch (error) {
      addToast('Upload video thất bại: ' + (error.response?.data?.message || error.message), 'error')
    } finally {
      setUploadingVideo(false)
    }
  }

  const handleGalleryUpload = async (e) => {
    e.preventDefault()
    if (!galleryFile) {
      addToast('Vui lòng chọn file ảnh', 'warning')
      return
    }

    setUploadingGallery(true)
    const formData = new FormData()
    formData.append('image', galleryFile)
    formData.append('title', galleryTitle)
    formData.append('description', galleryDescription)
    formData.append('category', galleryCategory)
    formData.append('price', galleryPrice || 0)

    try {
      await axios.post('/api/gallery', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      addToast('Upload mẫu xăm thành công!', 'success')
      setGalleryTitle('')
      setGalleryDescription('')
      setGalleryCategory('other')
      setGalleryPrice('')
      setGalleryFile(null)
      document.getElementById('gallery-file').value = ''
    } catch (error) {
      addToast('Upload mẫu xăm thất bại: ' + (error.response?.data?.message || error.message), 'error')
    } finally {
      setUploadingGallery(false)
    }
  }

  if (!isLoggedIn) {
    return (
      <div className="admin-page">
        <ToastContainer toasts={toasts} removeToast={removeToast} />
        <div className="admin-login">
          <motion.div
            className="login-card"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="login-header">
              <h2>Đăng nhập Admin</h2>
              <p className="login-subtitle">Duy Như Tattoo - Tiệm xăm vui vẻ</p>
            </div>
            <form onSubmit={handleLogin}>
              <div className="form-group">
                <label>Username</label>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập username"
                  required
                  disabled={loading}
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  required
                  disabled={loading}
                />
              </div>
              <button type="submit" className="btn-login" disabled={loading}>
                {loading ? (
                  <>
                    <FaSpinner className="spinner-icon" /> Đang đăng nhập...
                  </>
                ) : (
                  <>
                    <FaSignInAlt /> Đăng nhập
                  </>
                )}
              </button>
            </form>
            <p className="login-note">
              Lần đầu tiên? Hãy tạo tài khoản admin qua API: POST /api/admin/register
            </p>
          </motion.div>
        </div>
      </div>
    )
  }

  return (
    <div className="admin-page">
      <ToastContainer toasts={toasts} removeToast={removeToast} />
      <div className="admin-header">
        <h1>Admin Panel</h1>
        <button onClick={handleLogout} className="btn-logout">
          <FaSignOutAlt /> Đăng xuất
        </button>
      </div>

      <div className="admin-content">
        <div className="admin-section">
          <h2>
            <FaVideo /> Upload Video
          </h2>
          <form onSubmit={handleVideoUpload} className="upload-form">
            <div className="form-group">
              <label>Tiêu đề</label>
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Mô tả</label>
              <textarea
                value={videoDescription}
                onChange={(e) => setVideoDescription(e.target.value)}
                rows="3"
              />
            </div>
            <div className="form-group">
              <label>File Video</label>
              <input
                id="video-file"
                type="file"
                accept="video/*"
                onChange={(e) => setVideoFile(e.target.files[0])}
                required
              />
            </div>
            <button type="submit" className="btn-upload" disabled={uploadingVideo}>
              {uploadingVideo ? (
                <>
                  <FaSpinner className="spinner-icon" /> Đang upload...
                </>
              ) : (
                <>
                  <FaUpload /> Upload Video
                </>
              )}
            </button>
          </form>
        </div>

        <div className="admin-section">
          <h2>
            <FaImage /> Upload Mẫu Xăm
          </h2>
          <form onSubmit={handleGalleryUpload} className="upload-form">
            <div className="form-group">
              <label>Tiêu đề</label>
              <input
                type="text"
                value={galleryTitle}
                onChange={(e) => setGalleryTitle(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Mô tả</label>
              <textarea
                value={galleryDescription}
                onChange={(e) => setGalleryDescription(e.target.value)}
                rows="3"
              />
            </div>
            <div className="form-group">
              <label>Danh mục</label>
              <select
                value={galleryCategory}
                onChange={(e) => setGalleryCategory(e.target.value)}
              >
                <option value="traditional">Truyền thống</option>
                <option value="realism">Chân thực</option>
                <option value="geometric">Hình học</option>
                <option value="watercolor">Màu nước</option>
                <option value="minimalist">Tối giản</option>
                <option value="other">Khác</option>
              </select>
            </div>
            <div className="form-group">
              <label>Giá (VNĐ) - Để trống nếu chưa có giá</label>
              <input
                type="number"
                value={galleryPrice}
                onChange={(e) => setGalleryPrice(e.target.value)}
                min="0"
              />
            </div>
            <div className="form-group">
              <label>File Ảnh</label>
              <input
                id="gallery-file"
                type="file"
                accept="image/*"
                onChange={(e) => setGalleryFile(e.target.files[0])}
                required
              />
            </div>
            <button type="submit" className="btn-upload" disabled={uploadingGallery}>
              {uploadingGallery ? (
                <>
                  <FaSpinner className="spinner-icon" /> Đang upload...
                </>
              ) : (
                <>
                  <FaUpload /> Upload Mẫu
                </>
              )}
            </button>
          </form>
        </div>

        {adminInfo && (
          <div className="admin-section">
            <h2>Thông tin liên hệ</h2>
            <div className="admin-info">
              <p><strong>Zalo:</strong> {adminInfo.zalo || 'Chưa cập nhật'}</p>
              <p><strong>Facebook:</strong> {adminInfo.facebook || 'Chưa cập nhật'}</p>
              <p><strong>Email:</strong> {adminInfo.email || 'Chưa cập nhật'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default Admin

