/*==============================
  ユーザー情報
==============================*/

const users = [

    {
        userId: "admin",
        password: "password",
        role: "admin"
    },

    {
        userId: "user",
        password: "password",
        role: "user"
    }

];


/*==============================
  ログイン処理
==============================*/

const loginBtn =
document.getElementById(
    "loginBtn"
);

loginBtn.addEventListener(
    "click",
    () => {

        const id =
        document.getElementById(
            "userId"
        ).value;

        const password =
        document.getElementById(
            "password"
        ).value;

        const loginUser =
        users.find(
            user =>

            user.userId === id &&
            user.password === password
        );

        if(loginUser){

            sessionStorage.setItem(
                "isLogin",
                "true"
            );

            sessionStorage.setItem(
                "role",
                loginUser.role
            );

            location.href =
            "dashboard.html";

        }else{

            document.getElementById(
                "message"
            ).textContent =
            "IDまたはパスワードが違います";

        }

    }
);

/*==============================
  Enterキー制御（ログイン）
==============================*/
document.addEventListener("keydown", (event) => {

    if (event.key !== "Enter") return;

    const active = document.activeElement;

    // ID → Passwordへ
    if (active.id === "userId") {
        event.preventDefault();
        document.getElementById("password")?.focus();
        return;
    }

    // Password → ログイン実行
    if (active.id === "password") {
        event.preventDefault();
        document.getElementById("loginBtn")?.click();
        return;
    }
});

