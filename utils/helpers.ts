export const getImageDimention = (asspectRatio: string, baseSize = 512) => {
    const [width, heigt] = asspectRatio.split('/').map(Number)
    const scaleFactor = baseSize / Math.sqrt(width * heigt)

    let calculateWidth = Math.round(width * scaleFactor)
    let calculateHeight = Math.round(heigt * scaleFactor)

    calculateWidth = Math.floor(calculateWidth / 16) * 16
    calculateHeight = Math.floor(calculateHeight / 16) * 16

    return { width: calculateWidth, heigt: calculateHeight }
}