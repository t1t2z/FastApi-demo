该项目后端基于fastapi开发
前端由ai基于react代写

其中数据库是基于postgre构建，
开发流程是先写后端基础代码，开发途中由fastapiswagger代替前端调试
最后再前后端通信

其中我自己手写的部分是下面几个文件：FastApi-demo\fastapi-demo-products-get-post1\database.py
FastApi-demo\fastapi-demo-products-get-post1\main.py
FastApi-demo\fastapi-demo-products-get-post1\databse_modules.py
FastApi-demo\fastapi-demo-products-get-post1\module.py


前提条件：
有postgre数据库

运行命令：
    打开fastapi后端
    uvicorn main:app --reload

    打开前端
    npm start

成功后前端页面在localhost：3000


