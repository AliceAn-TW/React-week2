import { useState } from "react";

// style.css
import "./assets/style.css";

import axios from "axios";
// API 設定
const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function App() {
  // input表單資料狀態，
  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  // 登入狀態管理（判斷是否可以進入商品頁面）
  const [isAuth, setIsAuth] = useState(false); //預設未登入
  // 產品資料狀態，預設空陣列
  const [products, setProducts] = useState([]);
  // 當前選取的產品
  const [tempProduct, setTempProduct] = useState(null);

  // 表單輸入 事件處理
  const handleInputChange = (event) => {
    const { name, value } = event.target; //解構取值
    // 更新 input 的 value
    setFormData({
      //覆蓋形式
      ...formData, // 展開 保留原有的值
      [name]: value, //更新 input value
    });
  };

  // 登入 API
  const onSubmit = async (e) => {
    try {
      e.preventDefault(); //停止 submit 的預設事件
      // 發送登入請求
      const res = await axios.post(`${API_BASE}/admin/signin`, formData);
      // console.log(res.data);
      const { token, expired } = res.data;
      // 設定 Cookie
      document.cookie = `myToken=${token};expires=${new Date(expired)};`;
      // 將 Token 設定到 axios 的預設 Header，之後所有 API 請求都會自動帶上 Token
      axios.defaults.headers.common["Authorization"] = token;
      // 登入成功要切換畫面
      getProducts();
      setIsAuth(true);
    } catch (err) {
      // 登入失敗
      setIsAuth(false);
      alert(err.response.data.message);
    }
  };

  // 確認登入按鈕
  const checkLogin = async (e) => {
    try {
      // 從 Cookie 取得 Token
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("myToken="))
        ?.split("=")[1];
      // split 使用分號 ; 進行切割
      // find 找到 "myToken=" 開頭的物件
      // 再一次 split 使用等於 = 進行切割 myToken 是[0]，${token} 是 [1] >>>取得 Token
      axios.defaults.headers.common["Authorization"] = token;

      const res = await axios.post(`${API_BASE}/api/user/check`);
      if (res.data.success) {
        alert("確認已登入");
      }
    } catch (err) {
      console.log(err.response);
    }
  };

  // 取得產品列表
  const getProducts = async () => {
    try {
      const res = await axios.get(`${API_BASE}/api/${API_PATH}/admin/products`);
      setProducts(res.data.products);
    } catch (err) {
      console.log(err.response);
    }
  };

  return (
    <>
      {!isAuth ? (
        <div className="container login">
          <div className="row justify-content-center">
            <h1 className="h3 mb-3 font-weight-normal">請先登入</h1>
            <div className="col-8">
              <form
                id="form"
                className="form-signin"
                onSubmit={(e) => onSubmit(e)}
              >
                <div className="form-floating mb-3">
                  <input
                    type="email"
                    className="form-control"
                    name="username"
                    placeholder="name@example.com"
                    value={formData.username}
                    onChange={handleInputChange}
                  />
                  <label htmlFor="username">Email address</label>
                </div>
                <div className="form-floating">
                  <input
                    type="password"
                    className="form-control"
                    name="password"
                    placeholder="Password"
                    value={formData.password}
                    onChange={handleInputChange}
                  />
                  <label htmlFor="password">Password</label>
                </div>
                <button
                  className="btn btn-lg btn-primary w-100 mt-3"
                  type="submit"
                >
                  登入
                </button>
              </form>
            </div>
          </div>
        </div>
      ) : (
        <div>
          <div className="container">
            <button
              className="btn btn-danger mb-5"
              type="button"
              onClick={checkLogin}
            >
              確認是否登入
            </button>
            {/* 產品列表 */}
            <div className="row mt-5">
              <div className="col-md-6">
                <h2>產品列表</h2>
                <table className="table">
                  <thead>
                    <tr>
                      <th>產品名稱</th>
                      <th>原價</th>
                      <th>售價</th>
                      <th>是否啟用</th>
                      <th>查看細節</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((item) => (
                      <tr key={item.id}>
                        <td>{item.title}</td>
                        <td>{item.origin_price}</td>
                        <td>{item.price}</td>
                        <td>{item.is_enabled ? "啟用" : "不啟用"}</td>
                        <td>
                          <button
                            className="btn btn-primary"
                            onClick={() => setTempProduct(item)}
                          >
                            查看細節
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="col-md-6">
                <h2>單一產品細節</h2>
                {tempProduct ? (
                  <div className="card mb-3">
                    <img
                      src={tempProduct.imageUrl}
                      className="card-img-top primary-image"
                      alt="主圖"
                    />
                    <div className="card-body">
                      <h5 className="card-title">
                        {tempProduct.title}
                        <span className="badge bg-primary ms-2">
                          {tempProduct.category}
                        </span>
                      </h5>
                      <p className="card-text">
                        商品描述：{tempProduct.description}
                      </p>
                      <p className="card-text">
                        商品內容：{tempProduct.content}
                      </p>
                      <div className="d-flex">
                        <p className="card-text text-secondary">
                          <del>{tempProduct.origin_price}</del>
                        </p>
                        元 / {tempProduct.price} 元
                      </div>
                      <h5 className="mt-3">更多圖片：</h5>
                      <div className="d-flex flex-wrap">
                        {tempProduct.imagesUrl.map((item, index) => (
                          <img src={item} key={index} alt="" />
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-secondary">請選擇一個商品查看</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

export default App;
