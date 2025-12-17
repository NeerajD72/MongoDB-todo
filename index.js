import express from "express";
import path from "path";
import { MongoClient, ObjectId } from "mongodb";

const app = express();
const Publicpath=path.resolve('public')
app.use(express.static(Publicpath));
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: false }));
// MOngoDB  Database workin
const url ="mongodb://localhost:27017"
const dbName = "node-project";
const collectionName = "todo-app";
const client = new MongoClient(url);


let db;
const connection = async () => {
  if (db) {
    return db;
  } else {
    await client.connect();
    db = client.db(dbName);
    console.log("connect success");
    return db;
  }
};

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






// import express from "express";
// import path from "path";
// import { MongoClient, ObjectId } from "mongodb";
// import { fileURLToPath } from "url";
// import { dirname } from "path";

// const __filename = fileURLToPath(import.meta.url);
// const __dirname = dirname(__filename);

// const app = express();

// // views & static
// app.set("view engine", "ejs");
// app.set("views", path.join(__dirname, "views"));
// app.use(express.static(path.join(__dirname, "public")));
// app.use(express.urlencoded({ extended: false }));

// // MongoDB
// const url = process.env.MONGODB_URI;   // ✅ env variable
// const dbName = "node-project";
// const collectionName = "todo-app";
// const client = new MongoClient(url);

// let db;
// const connection = async () => {
//   if (db) return db;
//   await client.connect();
//   db = client.db(dbName);
//   return db;
// };

// // Routes
// app.get("/", async (req, res) => {
//   const collection = (await connection()).collection(collectionName);
//   const result = await collection.find().toArray();
//   res.render("list", { result });
// });

// app.get("/add", (req, res) => res.render("add"));

// app.post("/add", async (req, res) => {
//   const collection = (await connection()).collection(collectionName);
//   await collection.insertOne(req.body);
//   res.redirect("/");
// });

// app.get("/Delete/:id", async (req, res) => {
//   const collection = (await connection()).collection(collectionName);
//   await collection.deleteOne({ _id: new ObjectId(req.params.id) });
//   res.redirect("/");
// });

// app.get("/update/:id", async (req, res) => {
//   const collection = (await connection()).collection(collectionName);
//   const result = await collection.findOne({ _id: new ObjectId(req.params.id) });
//   res.render("update", { result });
// });

// app.post("/update/:id", async (req, res) => {
//   const collection = (await connection()).collection(collectionName);
//   await collection.updateOne(
//     { _id: new ObjectId(req.params.id) },
//     { $set: req.body }
//   );
//   res.redirect("/");
// });

// app.post("/multi-delete", async (req, res) => {
//   if (!req.body.checkbox) return res.redirect("/");
//   const ids = Array.isArray(req.body.checkbox)
//     ? req.body.checkbox.map(id => new ObjectId(id))
//     : [new ObjectId(req.body.checkbox)];

//   const collection = (await connection()).collection(collectionName);
//   await collection.deleteMany({ _id: { $in: ids } });
//   res.redirect("/");
// });

// export default app;
