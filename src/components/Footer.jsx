import React, { useEffect, useState } from 'react'
import { FaFacebook, FaPhone } from 'react-icons/fa'
import axios from 'axios'
import { getFacebookAvatar, getZaloAvatar, getFacebookMessengerLink, getZaloChatLink } from '../utils/socialUtils'
import './Footer.css'

const Footer = () => {
  const [adminInfo, setAdminInfo] = useState(null)

  useEffect(() => {
    const fetchAdminInfo = async () => {
      try {
        const response = await axios.get('/api/admin/info')
        setAdminInfo(response.data)
      } catch (error) {
        console.error('Error fetching admin info:', error)
      }
    }
    fetchAdminInfo()
  }, [])

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-section">
          <h3>Duy Như Tattoo</h3>
          <p>Tiệm xăm vui vẻ - Nghệ thuật trên da</p>
        </div>
        
        <div className="footer-section">
          <h3>Liên hệ</h3>
          {adminInfo && (
            <div className="contact-links">
              {adminInfo.zalo && (
                <a 
                  href={getZaloChatLink(adminInfo.zalo)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link"
                >
                  {getZaloAvatar(adminInfo.zalo) && (
                    <img 
                      src={getZaloAvatar(adminInfo.zalo)} 
                      alt="Zalo" 
                      className="footer-avatar"
                    />
                  )}
                  {!getZaloAvatar(adminInfo.zalo) && <FaPhone />}
                  <span>Zalo: {adminInfo.zalo}</span>
                </a>
              )}
              {adminInfo.facebook && (
                <a 
                  href={getFacebookMessengerLink(adminInfo.facebook, adminInfo.facebookPageId) || adminInfo.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="contact-link"
                >
                  {getFacebookAvatar(adminInfo.facebook, adminInfo.facebookPageId) && (
                    <img 
                      src={getFacebookAvatar(adminInfo.facebook, adminInfo.facebookPageId)} 
                      alt="Facebook" 
                      className="footer-avatar"
                    />
                  )}
                  {!getFacebookAvatar(adminInfo.facebook, adminInfo.facebookPageId) && <FaFacebook />}
                  <span>Facebook</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="footer-bottom">
        <p>&copy; 2024 Duy Như Tattoo. All rights reserved.</p>
      </div>
    </footer>
  )
}

export default Footer

