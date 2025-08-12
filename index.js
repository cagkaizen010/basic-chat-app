import express from 'express'
import path from 'path'
import { createServer } from 'http'
import { Server } from 'socket.io'
import { createClient } from '@supabase/supabase-js'
import dotenv from 'dotenv'

dotenv.config({path: './.env'})

const supabase = createClient(
    process.env.SUPABASE_URL,
    process.env.SUPABASE_SERVICE_ROLE_KEY
    // process.env.SUPABASE_ANON_KEY
)

const retrieveChat = async () => {
    const {data, error} = await supabase
    .from('messages')
    .select('*')
    // console.log(data)
    return data
}

const uploadMessage = async (i) => {
    const {data, error} = await supabase
    .from('messages')
    .insert(
        {
            message: i.msg,
            name: i.name
        },
    )
    .select()
    if (error) console.log(error)
    // else console.log(data) 
    return data[0]
}

const app = express()
const port = 3000
const server = createServer(app)
const io = new Server(server)
// const supabase = createClient({
// })

app.use(express.static('static'))

app.set('view engine', 'ejs')
app.set('views', './views')

app.get('/', (req, res) => {
    res.render('index', {name: 'Why is there a name?'})
})

io.on('connection', (socket) => {
    console.log("Connection established")

    socket.on('retrieve', () => {
        retrieveChat().then((res) => {
            io.emit('msg retrieve', res)
        })
    })

    socket.on('chat message', async (data) => {
        console.log("Uploading message")

        uploadMessage({msg: data.msg, name: data.name }).then((res) => {
            io.emit('chat message', res)
        })
    })
})

server.listen(port, () => {
    console.log(`simple-chat is listening at http://localhost:${port}`)
})