const express=require("express");
const {query}=require("./config/db.js")
const app=express()
app.use(express.json())
const alpha="0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"
function encode(num){
    let l=[]
    while(num){
        const rem=num%62
        l.push(alpha[rem])
        num=Math.trunc(num/62)
    }
    let shortcode=""    
    for(let i=l.length-1;i>=0;i--){
        shortcode+=l[i];
    }
    return shortcode
}
app.get('/',(req,res) => {
    res.send("welcome to url shortner")
})
app.get('/link',(req,res)=>{
    res.send("hello mewo")
})
app.post('/link', async(req,res,next)=>{
    try{
        const {url}=req.body
        if(!url){
            return res.status(404).json({error: "url is required"})
        }
        const existing=await query(`select id,code from links where long_url=$1`,[url]);
        if(existing.rows.length >0 && existing.rows[0].code){
            const code=existing.rows[0].code;
            const shorturl=`http://localhost:3000/shorturl/${code}`;
            return res.status(200).json({"shortned_url": shorturl});
        }
        const table=await query(
            'insert into links (long_url) values ($1) returning id',
            [url]
        );
        const id=table.rows[0].id
        const code=encode(id)
        await query(`update links set code = $1 where id= $2`,[code,id]);
        const shorturl=`http://localhost:3000/shorturl/${code}` 
        res.status(201).json({'shortned url':shorturl})
    } catch(err){
        next(err);
    }
})

app.get('/shorturl/:code',async (req,res,next)=>{
    try{
        const code=req.params.code 
        const result=await query(
            `select long_url from links
            where code=$1`,[code]
        )
        if(result.rows.length==0){
            res.status(404).send("Short URL not found");
        }
        res.redirect(result.rows[0].long_url);
    }catch(err){
        next(err);
    }
})
app.listen(3000,() =>{
    console.log("listen on http://localhost:3000");
})