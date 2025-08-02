import { ActivityIndicator, Alert, Dimensions, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { ColorCode } from '../utils/Colors'
import { Stack } from "expo-router";
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Dropdown } from 'react-native-element-dropdown';
import { useState } from "react";
import { getImageDimention } from "@/utils/helpers";
import * as MediaLiabrary from 'expo-media-library'
import * as FileSystem from 'expo-file-system'
import moment from 'moment'
import * as Sharing from 'expo-sharing'


export default function Index() {

  const [modal, setModal] = useState<string>('');
  const [aspectRation, setAspectRatio] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [prompt, setPromt] = useState<string>("")
  const [imageUrl, setImageUrl] = useState<any>('')

  // console.log('....prompt.....',prompt)

  const handleDownload =async()=>{
    const base64Code =imageUrl.split("data:image/jpeg;base64,")[1]
    const date = moment().format('YYYYMMDDhhmmss')

    try{
      const fileName = FileSystem.documentDirectory +  `${date}.jpeg`
      await FileSystem.writeAsStringAsync(fileName,base64Code,{
        encoding:FileSystem.EncodingType.Base64
      })
      await MediaLiabrary.saveToLibraryAsync(fileName)
      alert("Downloaded Successfully")
    }catch(err){
      console.log('err',err)
    }
  }


  const handleSharing =async()=>{
     const base64Code =imageUrl.split("data:image/jpeg;base64,")[1]
    const date = moment().format('YYYYMMDDhhmmss')
    console.log('---fileName---')
    try{
      const fileName = FileSystem.documentDirectory +  `${date}.jpeg`
      await FileSystem.writeAsStringAsync(fileName,base64Code,{
        encoding:FileSystem.EncodingType.Base64
      })
      console.log(';;;...fileName...',fileName)
       Sharing.shareAsync(fileName)
    }catch(err){
      console.log('err',err)
    }
  }



  const generatePrompt = () => {
    const prompt = examplePrompts[Math.floor(Math.random() * examplePrompts.length)]
    setPromt(prompt)
  }

  const generateImage = async () => {
    console.log(prompt + aspectRation + modal)
    setIsLoading(true)
    const MODAL_URL = `https://router.huggingface.co/hf-inference/models/${modal}`
    const { width, heigt } = getImageDimention(aspectRation)
    console.log('width,heigt;;;;', width, heigt)
    const API_KEY = process.env.EXPO_PUBLIC_API_KEY
    console.log('API_KEY;;',API_KEY)
    try {
      const response = await fetch(MODAL_URL, {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          inputs: prompt,
          parameters: { width, heigt }
        })
      })

      console.log('..response...',response)
      if (!response.ok) throw new Error((await response.json()).error)
      const blob = await response.blob()
      console.log('...blob....', blob)
      const fileReader = new FileReader()
      fileReader.readAsDataURL(blob)
      fileReader.onload =()=>{
        const base64Data = fileReader.result
        setImageUrl(base64Data)
        setIsLoading(false)
        console.log('---base64Data----',base64Data)
      }
    } catch (error) {
      console.log('err', error)
    }
  }


  const modalData = [
    { label: 'Flux.1-dev', value: 'black-forest-labs/FLUX.1-dev' },
    { label: 'Flux.1-schnell', value: 'black-forest-labs/FLUX.1-schnell' },
    { label: 'Stable Diffusion 3.5L', value: 'stabilityai/stable-diffusion-3.5-large' },
    { label: 'Stable Diffusion XL', value: 'stabilityai/stable-diffusion-xl-base-1.0' },
    { label: 'Stable Diffusion v1.5', value: 'stable-diffusion-v1-5/stable-diffusion-v1-5' }
  ];


  const aspectRatioData = [
    { label: '1/1', value: '1/1' },
    { label: '16/9', value: '16/9' },
    { label: '9/16', value: '9/16' },
  ];


  const examplePrompts = [
    "A jogger running fast, happy expression, airbrush caricature",
    "A futuristic hopeful busy city, purple and green color scheme",
    "llustration of dinosaurs drawn by a child, the illustrations are cute and heartwarming",
    "A futuristic cityscape with flying cars and futuristic buildings",
    "A vintage red convertible driving along a winding coastal road at sunset, with the ocean waves crashing against rugged cliffs and seagulls soaring in the sky",
    "An old steampunk airship floating through golden clouds at sunset",
    "A future Mars colony with glass domes and gardens against red mountains",
    "Generate an image featuring celestial bodies in the vastness of space. Include planets, stars, and galaxies to create a captivating cosmic scene",
    "A dragon sleeping on gold coins in a crystal cave",
    "An underwater kingdom with merpeople and glowing coral buildings",
    "A floating island with waterfalls pouring into clouds below",
    "A Young Woman Sitting on a Wooden Bench in a Sunlit Park, with Flowers in the Background",
    "A robot painting in a sunny studio with art supplies around it",
    "A magical library with floating glowing books and spiral staircases",
    "Generate an image capturing the moon landing, featuring a lone astronaut standing on the lunar surface. Show the Apollo 11’s Eagle module sitting nearby",
    "A cosmic beach with glowing sand and an aurora in the night sky",
    "A medieval marketplace with colorful tents and street performers",
    "A cyberpunk city with neon signs and flying cars at night",
    "A peaceful bamboo forest with a hidden ancient temple",
    "A giant turtle carrying a village on its back in the ocean",
    "Futuristic Flying Car Soaring Above a Sprawling Cityscape",
  ];


  return (
    <>
      <Stack.Screen options={{
        title: "AI Image Generator",
        headerStyle: { backgroundColor: ColorCode.background },
        headerTitleStyle: { color: ColorCode.text }
      }} />
      <View style={styles.container}>

        <View style={{ height: 150 }}>
          <TextInput
            placeholder="Describe your imagination in detail..."
            placeholderTextColor={ColorCode.placeholder}
            style={styles.inputFeild}
            numberOfLines={3}
            multiline={true}
            value={prompt}
            onChangeText={(text) => setPromt(text)}
          />

          <TouchableOpacity
            style={styles.idealButton}
            onPress={() => generatePrompt()}>
            <FontAwesome5 name="dice" size={20} color={ColorCode.white} />
          </TouchableOpacity>
        </View>


        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          data={modalData}
          maxHeight={300}
          labelField="label"
          valueField="value"
          placeholder="Select Modal"
          value={modal}
          onChange={item => {
            setModal(item.value);
          }}

        />



        <Dropdown
          style={styles.dropdown}
          placeholderStyle={styles.placeholderStyle}
          selectedTextStyle={styles.selectedTextStyle}
          data={aspectRatioData}
          maxHeight={300}
          labelField="label"
          valueField="value"
          placeholder="Select Aspect ratio"
          value={aspectRation}
          onChange={item => {
            setAspectRatio(item.value);
          }}

        />

        <TouchableOpacity
          style={styles.button}
          onPress={() => { generateImage() }}
        >
          <Text style={styles.butnText}>Generate</Text>
        </TouchableOpacity>


        {isLoading && <View style={[styles.imageContainer, { justifyContent: "center" }]}>
          <ActivityIndicator size={'large'} />
        </View>}


        {imageUrl && (
          <>
          <View style={styles.imageContainer}>
          <Image source={{uri: imageUrl}} style={styles.image} />
        </View>
         <View style={styles.btnContainer}>
          <TouchableOpacity 
          onPress={()=>handleDownload()}
          style={styles.downloadBtn}>
            <FontAwesome5 name="download" size={20} />
          </TouchableOpacity>

          <TouchableOpacity
          onPress={()=>handleSharing()}
           style={styles.downloadBtn}>
            <FontAwesome5 name="share" size={20} />
          </TouchableOpacity>
        </View>
          </>
          )}

       

      </View>
    </>

  );
}

const WIDTH = Dimensions.get('window').width
const HEIGHT = Dimensions.get('window').height

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: ColorCode.background
  },
  inputFeild: {
    backgroundColor: ColorCode.dark,
    padding: 20,
    borderRadius: 10,
    borderColor: ColorCode.accent,
    borderWidth: StyleSheet.hairlineWidth,
    fontSize: 16,
    fontWeight: 500,
    letterSpacing: 0.2,
    height: 150,
    color: ColorCode.text
  },
  idealButton: {
    backgroundColor: ColorCode.accent,
    padding: 16,
    borderRadius: "50%",
    alignSelf: 'flex-end',
    position: "relative",
    bottom: 60,
    right: 20


  },
  dropdown: {
    marginTop: 20,
    height: 50,
    backgroundColor: ColorCode.dark,
    borderRadius: 10,
    borderColor: ColorCode.accent,
    borderWidth: StyleSheet.hairlineWidth,
    padding: 12
  },
  placeholderStyle: {
    fontSize: 16,
    color: ColorCode.placeholder,

  },
  selectedTextStyle: {
    fontSize: 16,
    color: ColorCode.text,
  },
  button: {
    backgroundColor: ColorCode.accent,
    padding: 12,
    marginTop: 20,
    borderRadius: 18,
    alignItems: "center"
  },
  butnText: {
    color: "black",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1.2
  },
  imageContainer: {
    height: 300,
    width: WIDTH - 40,
    marginTop: 20,
    borderColor: ColorCode.accent,
    borderWidth: StyleSheet.hairlineWidth,

  },
  image: {
    flex: 1,
    resizeMode: "contain",
    width: "100%",

  },
  downloadBtn: {
    height: 45,
    width: 45,
    borderRadius: "50%",
    backgroundColor: "rgba(255,255,255,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  btnContainer: {
    flexDirection: "row",
    marginTop: 10,
    justifyContent: 'space-evenly'
  }

})
