import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FaPlay, FaImages } from 'react-icons/fa'
import './Home.css'

const Home = () => {
  return (
    <div className="home">
      <motion.div 
        className="hero"
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="hero-title">
          <span className="gradient-text">Duy Như Tattoo</span>
        </h1>
        <p className="hero-subtitle">Tiệm xăm vui vẻ - Nghệ thuật trên da</p>
        <p className="hero-description">
          Khám phá những tác phẩm nghệ thuật độc đáo và xem quá trình thực hiện của chúng tôi
        </p>
        
        <div className="hero-buttons">
          <Link to="/videos" className="btn btn-primary">
            <FaPlay /> Xem Videos
          </Link>
          <Link to="/gallery" className="btn btn-secondary">
            <FaImages /> Xem Mẫu
          </Link>
        </div>
      </motion.div>

      <div className="features">
        <motion.div 
          className="feature-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="feature-icon">🎨</div>
          <h3>Nghệ thuật độc đáo</h3>
          <p>Những thiết kế độc quyền và sáng tạo</p>
        </motion.div>

        <motion.div 
          className="feature-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="feature-icon">✨</div>
          <h3>Chất lượng cao</h3>
          <p>Mực và thiết bị nhập khẩu, an toàn tuyệt đối</p>
        </motion.div>

        <motion.div 
          className="feature-card"
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <div className="feature-icon">💫</div>
          <h3>Thợ xăm chuyên nghiệp</h3>
          <p>Kinh nghiệm lâu năm, tay nghề cao</p>
        </motion.div>
      </div>
    </div>
  )
}

export default Home

