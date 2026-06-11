from fastapi import FastAPI,Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from module import Product
from database import session,engine
import databse_modules

databse_modules.Base.metadata.create_all(bind=engine)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

ls = [
        Product(id=1, name='mobile', price=10000, description='this is a mobile'),
        Product(id=2, name='laptop', price=50000, description='this is a laptop'),
        Product(id=3, name='headphone', price=2000, description='this is a headphone'),
        Product(id=4, name='watch', price=5000, description='this is a watch'),
        Product(id=5, name='camera', price=15000, description='this is a camera'),
        Product(id=6, name='printer', price=8000, description='this is a printer'),
]

def init_db():
    db = session()
    count =  db.query(databse_modules.Product).count()

    if count == 0:
        for product in ls:
            db.add(databse_modules.Product(**product.model_dump()))
        
        db.commit()
    # print(count)

init_db()

def get_db():
    db = session()
    try:
        yield db
    finally:
        db.close()



@app.get('/')
def greet():
    return 'Greet !!!!'


# breakpoint()
@app.get('/products')
def get_products(db :Session = Depends(get_db)):
    db_products = db.query(databse_modules.Product).all()
    return db_products


@app.get('/product/{id}')
def get_specila_product(id:int,db :Session = Depends(get_db)):
    db_product = db.query(databse_modules.Product).filter(databse_modules.Product.id == id).first()
    if db_product:
        return db_product
    return 'product dose not exist'    


@app.post('/product')
def post_product(product: Product,db:Session = Depends(get_db)):
    db_product = db.query(databse_modules.Product).filter(databse_modules.Product.id == product.id).first()
    if db_product:
        return 'product has existed'

    db.add(databse_modules.Product(**product.model_dump()))
    db.commit()
    return product

@app.put('/updateproduct/{id}')
def update_product(id:int,product:Product,db:Session = Depends(get_db)):
    db_product = db.query(databse_modules.Product).filter(databse_modules.Product.id == id).first()    
    if not db_product:
        return 'Updated Failed,because product has not existed'
    
    db_product.name = product.name
    db_product.price = product.price
    db_product.description = product.description

    db.commit()

    return 'Updated Successfully'


@app.delete('/product/{id}')
def delete_product(id:int,db:Session = Depends(get_db)):
    db_product = db.query(databse_modules.Product).filter(databse_modules.Product.id == id).first()    
    if db_product:
        db.delete(db_product)
        db.commit()
        return 'Deleted Successfully'
    return 'product is not exist'




            
            


