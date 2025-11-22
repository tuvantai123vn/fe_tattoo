import React, { useState, useEffect, useRef } from 'react'
import axios from 'axios'
import { motion } from 'framer-motion'
import { FaHeart, FaPlay, FaPause } from 'react-icons/fa'
import { useInView } from 'react-intersection-observer'
import { API_BASE_URL } from '../config'
import './Videos.css'

const Videos = () => {
  const [videos, setVideos] = useState([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const videoRefs = useRef({})

  useEffect(() => {
    fetchVideos()
  }, [])

  const fetchVideos = async () => {
    try {
      const response = await axios.get('/api/videos')
      setVideos(response.data)
      setLoading(false)
    } catch (error) {
      console.error('Error fetching videos:', error)
      setLoading(false)
    }
  }

  const handleScroll = (e) => {
    const container = e.target
    const scrollTop = container.scrollTop
    const itemHeight = container.clientHeight
    const newIndex = Math.round(scrollTop / itemHeight)
    
    if (newIndex !== currentIndex && newIndex >= 0 && newIndex < videos.length) {
      // Pause current video
      if (videoRefs.current[currentIndex]) {
        videoRefs.current[currentIndex].pause()
      }
      
      setCurrentIndex(newIndex)
      
      // Play new video
      if (videoRefs.current[newIndex]) {
        videoRefs.current[newIndex].play()
      }
    }
  }

  const handleLike = async (videoId) => {
    try {
      await axios.post(`/api/videos/${videoId}/like`)
      setVideos(videos.map(v => 
        v._id === videoId ? { ...v, likes: v.likes + 1 } : v
      ))
    } catch (error) {
      console.error('Error liking video:', error)
    }
  }

  const VideoItem = ({ video, index }) => {
    const { ref, inView } = useInView({
      threshold: 0.5,
      triggerOnce: false
    })

    useEffect(() => {
      if (inView && index === currentIndex) {
        if (videoRefs.current[index]) {
          videoRefs.current[index].play()
        }
      } else {
        if (videoRefs.current[index]) {
          videoRefs.current[index].pause()
        }
      }
    }, [inView, index])

    return (
      <div ref={ref} className="video-item">
        <div className="video-container">
          <video
            ref={el => videoRefs.current[index] = el}
            src={video.videoUrl.startsWith('http') ? video.videoUrl : `${API_BASE_URL}${video.videoUrl}`}
            className="video-player"
            loop
            muted
            playsInline
          />
          <div className="video-overlay">
            <div className="video-info">
              <h3 className="video-title">{video.title}</h3>
              {video.description && (
                <p className="video-description">{video.description}</p>
              )}
            </div>
            <div className="video-actions">
              <button 
                className="action-btn like-btn"
                onClick={() => handleLike(video._id)}
              >
                <FaHeart />
                <span>{video.likes}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="videos-loading">
        <div className="spinner"></div>
        <p>Đang tải videos...</p>
      </div>
    )
  }

  if (videos.length === 0) {
    return (
      <div className="videos-empty">
        <p>Chưa có video nào. Admin hãy upload video nhé!</p>
      </div>
    )
  }

  return (
    <div className="videos-page">
      <div className="videos-container" onScroll={handleScroll}>
        {videos.map((video, index) => (
          <VideoItem key={video._id} video={video} index={index} />
        ))}
      </div>
    </div>
  )
}

export default Videos

