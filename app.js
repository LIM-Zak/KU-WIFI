document.addEventListener('DOMContentLoaded', () => {
    
    // --- 페이지 이동 로직 ---
    const viewBoardBtn = document.getElementById('view-board-btn');
    const backBtn = document.getElementById('back-btn');

    if (viewBoardBtn) viewBoardBtn.addEventListener('click', () => window.location.href = 'board.html');
    if (backBtn) backBtn.addEventListener('click', () => window.location.href = 'index.html');

    // --- 게시판 핵심 로직 ---
    const boardList = document.getElementById('board-list');
    
    // 게시판 페이지에 있을 때만 실행
    if (boardList) {
        const saveBtn = document.getElementById('save-btn');
        const contentInput = document.getElementById('suggestion-input');
        const authorInput = document.getElementById('author-input');
        
        let isEditing = false; // 현재 수정 중인지 확인하는 변수
        let editId = null;     // 수정 중인 글의 ID

        loadPosts(); // 초기 로딩

        // 1. 등록(또는 수정) 버튼 클릭
        saveBtn.addEventListener('click', () => {
            const content = contentInput.value.trim();
            const author = authorInput.value.trim();

            if (!content || !author) {
                alert("이름과 내용을 모두 입력해주세요!");
                return;
            }

            if (isEditing) {
                updatePost(editId, content, author); // 수정 모드면 수정 함수 실행
            } else {
                createPost(content, author); // 아니면 새 글 작성
            }
            
            // 입력창 초기화
            contentInput.value = "";
            authorInput.value = "";
        });

        // 2. 글 작성 (Create)
        function createPost(content, author) {
            let posts = getPosts();
            const newPost = {
                id: Date.now(), // 현재 시간을 고유 ID로 사용
                content: content,
                author: author
            };
            posts.push(newPost);
            saveToLocal(posts);
            loadPosts();
        }

        // 3. 글 수정 저장 (Update)
        function updatePost(id, newContent, newAuthor) {
            let posts = getPosts();
            // ID가 일치하는 글을 찾아 내용 변경
            posts = posts.map(post => {
                if (post.id === id) {
                    return { ...post, content: newContent, author: newAuthor };
                }
                return post;
            });
            saveToLocal(posts);
            
            // 수정 모드 종료 및 초기화
            isEditing = false;
            editId = null;
            saveBtn.innerText = "등록하기";
            saveBtn.classList.remove("secondary-btn"); // 스타일 원복
            saveBtn.classList.add("primary-btn");
            
            loadPosts();
        }

        // 4. 글 삭제 (Delete)
        window.deletePost = function(id) {
            if(confirm("정말 삭제하시겠습니까?")) {
                let posts = getPosts();
                posts = posts.filter(post => post.id !== id); // 해당 ID만 뺌
                saveToLocal(posts);
                loadPosts();
            }
        };

        // 5. 수정 모드 시작 (Start Edit)
        window.startEdit = function(id) {
            const posts = getPosts();
            const post = posts.find(p => p.id === id);
            
            if (post) {
                // 입력창에 기존 내용 채워넣기
                contentInput.value = post.content;
                authorInput.value = post.author;
                
                // 수정 모드로 상태 변경
                isEditing = true;
                editId = id;
                
                // 버튼 모양 변경
                saveBtn.innerText = "수정 완료";
                saveBtn.classList.remove("primary-btn");
                saveBtn.classList.add("secondary-btn"); // 보라색 테두리 버튼으로 변경
                
                contentInput.focus(); // 입력창으로 커서 이동
            }
        };

        // 6. 화면 그리기 (Read)
        function loadPosts() {
            const posts = getPosts();
            boardList.innerHTML = "";

            // 최신순 정렬
            posts.slice().reverse().forEach(post => {
                const li = document.createElement('li');
                li.className = 'board-item';
                li.innerHTML = `
                    <div class="post-content">
                        <span class="board-title">${post.content}</span>
                        <span class="board-author">작성자: ${post.author}</span>
                    </div>
                    <div class="action-buttons">
                        <button onclick="startEdit(${post.id})" class="mini-btn edit-btn">수정</button>
                        <button onclick="deletePost(${post.id})" class="mini-btn del-btn">삭제</button>
                    </div>
                `;
                boardList.appendChild(li);
            });
        }

        // 공통: 로컬스토리지 가져오기
        function getPosts() {
            return JSON.parse(localStorage.getItem('suggestions')) || [];
        }

        // 공통: 로컬스토리지 저장하기
        function saveToLocal(posts) {
            localStorage.setItem('suggestions', JSON.stringify(posts));
        }
    }
});