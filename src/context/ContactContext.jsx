import React, { createContext, useContext, useState } from 'react'

const ContactContext = createContext()

export const useContact = () => {
  const context = useContext(ContactContext)
  if (!context) {
    throw new Error('useContact must be used within ContactProvider')
  }
  return context
}

export const ContactProvider = ({ children }) => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [isContactOpen, setIsContactOpen] = useState(false)

  const openContact = (image = null) => {
    setSelectedImage(image)
    setIsContactOpen(true)
  }

  const closeContact = () => {
    setIsContactOpen(false)
    setSelectedImage(null)
  }

  return (
    <ContactContext.Provider
      value={{
        selectedImage,
        isContactOpen,
        openContact,
        closeContact,
      }}
    >
      {children}
    </ContactContext.Provider>
  )
}

