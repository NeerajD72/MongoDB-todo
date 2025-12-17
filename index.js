import express from "express";
import path from "path";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
const Publicpath = path.resolve("public");
app.use(express.static(Publicpath));
app.set("view engine", "ejs");

// MOngoDB  Database workin
const url = "mongodb://localhost:27017";
const dbName = "node-project";
const collectionName = "todo-app";
const client = new MongoClient(url);

const connection = async () => {
  let db;
  if (db) {
    return db;
  } else {
    await client.connect();
    db = client.db(dbName);
    console.log("connect success");
    return db;
  }
};

app.use(express.urlencoded({ extended: false }));

// ..............................


// show task list on home page
app.get("/", async(req, resp) => {
  const db=await connection()
  const collection=db.collection(collectionName)
  const result=await collection.find().toArray()
  // console.log(result)
  resp.render("list",{result});
});


// render to the add.ejs file 
app.get("/add", (req, resp) => {
  resp.render("add");
});


// it's save the task to database
app.post("/add", async (req, resp) => {
  const db = await connection();
  const collection = db.collection(collectionName);
  const result = await collection.insertOne(req.body);
  if (result) {
    resp.redirect("/");
  } else {
    resp.redirect("/add");
  }
});


// it's delete the task
app.get('/Delete/:id',async(req,resp)=>{
    const db=await connection()
  const collection=db.collection(collectionName)
  const result=await collection.deleteOne({_id: new ObjectId(req.params.id)})
  console.log(result)
  if(result){
    resp.redirect('/')
  }else{
    resp.send('failed')
  }
})


// this is for get the task again to the input and textarea field for updation.
app.get('/update/:id',async(req,resp)=>{
    const db=await connection()
  const collection=db.collection(collectionName)
  const result=await collection.findOne({_id: new ObjectId(req.params.id)})
  console.log(result)
  if(result){
    resp.render('update',{result})
  }else{
    resp.send('failed')
  }
})


// this line of code update the task and save in database.
app.post('/update/:id',async(req,resp)=>{
  const db=await connection()
  const collection=db.collection(collectionName)
  const updatedData={$set:{title:req.body.title,description:req.body.description}}
  const result=await collection.updateOne({_id: new ObjectId(req.params.id)},updatedData)
  console.log(result)
  if(result){
    resp.redirect('/')
  }else{
    resp.send('failed')
  }
})

// for multi-selected  delete
app.post('/multi-delete',async(req,resp)=>{
  const db=await connection()
  const collection=db.collection(collectionName)
  // console.log(req.body.selectedtask)
  let selected_task=undefined
  if(Array.isArray(req.body.checkbox)){
      selected_task=req.body.checkbox.map((id)=> new ObjectId(id))
  }
else{
  selected_task= [new ObjectId(req.body.checkbox)]
}
  const result=await collection.deleteMany({_id:{$in:selected_task}})
  if(result){
    resp.redirect('/')
  }else{
    resp.send('failed')
  }

})


app.listen(2500);
