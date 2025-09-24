let video=document.getElementById('webcam')
let canvas=document.getElementById('canvasOutput')
let ctx=canvas.getContext('2d')
let stream=null
let layerSelect=document.getElementById('layerSelect')
let overlayImage=new Image()
let faceCascade=null

function onOpenCvReady(){
    faceCascade=new cv.CascadeClassifier()
    let utils=new Utils('errorMessage')
    utils.createFileFromUrl('haarcascade_frontalface_default.xml','https://raw.githubusercontent.com/opencv/opencv/master/data/haarcascades/haarcascade_frontalface_default.xml',()=>{
        faceCascade.load('haarcascade_frontalface_default.xml')
    })
}

document.getElementById('imageUpload').addEventListener('change',function(e){
    let file=e.target.files[0]
    let img=new Image()
    img.onload=function(){
        canvas.width=img.width
        canvas.height=img.height
        ctx.drawImage(img,0,0,img.width,img.height)
        detectFaces()
    }
    img.src=URL.createObjectURL(file)
})

document.getElementById('startWebcam').addEventListener('click',async()=>{
    stream=await navigator.mediaDevices.getUserMedia({video:true})
    video.srcObject=stream
    video.style.display='block'
    canvas.width=video.videoWidth||640
    canvas.height=video.videoHeight||480
    requestAnimationFrame(processWebcam)
})

document.getElementById('stopWebcam').addEventListener('click',()=>{
    if(stream){stream.getTracks().forEach(track=>track.stop())}
    video.style.display='none'
})

layerSelect.addEventListener('change',()=>{
    if(layerSelect.value==='glasses') overlayImage.src='https://i.ibb.co/FJg5w6R/glasses.png'
    else if(layerSelect.value==='hat') overlayImage.src='https://i.ibb.co/CKV0vhX/hat.png'
    else overlayImage.src=''
})

function detectFaces(){
    let src=cv.imread(canvas)
    let gray=new cv.Mat()
    cv.cvtColor(src,gray,cv.COLOR_RGBA2GRAY,0)
    let faces=new cv.RectVector()
    let msize=new cv.Size(0,0)
    faceCascade.detectMultiScale(gray,faces,1.1,3,0,msize,msize)
    for(let i=0;i<faces.size();i++){
        let face=faces.get(i)
        ctx.strokeStyle='red'
        ctx.lineWidth=3
        ctx.strokeRect(face.x,face.y,face.width,face.height)
        if(overlayImage.src){
            ctx.drawImage(overlayImage,face.x,face.y,face.width,face.height/2)
        }
    }
    src.delete();gray.delete();faces.delete()
}

function processWebcam(){
    if(video.readyState!==video.HAVE_ENOUGH_DATA){requestAnimationFrame(processWebcam);return}
    canvas.width=video.videoWidth
    canvas.height=video.videoHeight
    ctx.drawImage(video,0,0,canvas.width,canvas.height)
    let src=cv.imread(canvas)
    let gray=new cv.Mat()
    cv.cvtColor(src,gray,cv.COLOR_RGBA2GRAY,0)
    let faces=new cv.RectVector()
    let msize=new cv.Size(0,0)
    faceCascade.detectMultiScale(gray,faces,1.1,3,0,msize,msize)
    for(let i=0;i<faces.size();i++){
        let face=faces.get(i)
        ctx.strokeStyle='red'
        ctx.lineWidth=3
        ctx.strokeRect(face.x,face.y,face.width,face.height)
        if(overlayImage.src){
            ctx.drawImage(overlayImage,face.x,face.y,face.width,face.height/2)
        }
    }
    src.delete();gray.delete();faces.delete()
    requestAnimationFrame(processWebcam)
}