const serverAddress = window.location.hostname;
// Ảnh và tên đội
const imgElement1 = document.getElementById('image-1');
const imgElement2 = document.getElementById('image-2');
const messageElement1 = document.getElementById('message-1');
const messageElement2 = document.getElementById('message-2');
const ws = new WebSocket(`ws://${serverAddress}:3000`);

// Lắng nghe thông báo WebSocket
ws.onmessage = (event) => {
    // Dữ liệu nhận được từ server có thể là chuỗi có định dạng "imageLink1|imageLink2|message1|message2"
    const data = event.data.split('|');

    if (data.length === 4) {
        const [imageLink1, imageLink2, message1, message2] = data;

        // Kiểm tra và hiển thị các ảnh và tin nhắn
        console.log('Received image links and messages:', data);

        // Cập nhật src của các ảnh
        imgElement1.src = imageLink1;
        imgElement2.src = imageLink2;

        // Cập nhật tin nhắn cho từng ảnh
        messageElement1.textContent = message1;  // Hiển thị tin nhắn cho ảnh 1
        messageElement2.textContent = message2;  // Hiển thị tin nhắn cho ảnh 2
    } else {
        console.error('Received unexpected data:', event.data);
    }
};

// Khi kết nối WebSocket thành công
ws.onopen = () => {
    console.log('Connected to WebSocket');
};

ws.onerror = (error) => {
    console.error('WebSocket error:', error);
};

ws.onclose = () => {
    console.log('WebSocket closed');
};
//const images = ['image1.jpg', 'image2.jpg', 'image3.jpg']; // Array of image paths
let currentImageIndex = 0;

function changeBackgroundImage() {
    // Cycle through the images array
    currentImageIndex = (currentImageIndex + 1) % images.length;
    document.body.style.backgroundImage = `url('${images[currentImageIndex]}')`;
}

// Event listener for window resize
window.addEventListener('resize', changeBackgroundImage);

function fetchAndUpdateScores() {
    fetch('/api/scores-data')
        .then(response => response.json())
        .then(data => {
            const { judges, rounds } = data;
            const headerRow = document.getElementById('header-row');
            const tbody = document.getElementById('results-tbody');
            let redTotalPoints = 0;
            let blueTotalPoints = 0;

            headerRow.innerHTML = '';
            tbody.innerHTML = '';

            // Create table header
            judges.forEach(judge => {
                const th = document.createElement('th');
                th.textContent = judge;
                headerRow.appendChild(th);
            });

            // Create table rows for each round
            rounds.forEach((roundData) => {
                const tr = document.createElement('tr');
                let redCount = 0;
                let blueCount = 0;

                judges.forEach(judge => {
                    const td = document.createElement('td');
                    const color = roundData[judge] || '';
                    td.className = `result-color-box ${color}`;
                    tr.appendChild(td);

                    if (color === 'red') redCount++;
                    if (color === 'blue') blueCount++;
                });

                if (redCount > blueCount) redTotalPoints++;
                else if (blueCount > redCount) blueTotalPoints++;

                tbody.appendChild(tr);
            });

            document.getElementById('red-points').textContent = redTotalPoints;
            document.getElementById('blue-points').textContent = blueTotalPoints;
        })
        .catch(error => console.error('Error fetching scores:', error));
}


// Fetch and update scores every 1 second
setInterval(fetchAndUpdateScores, 1000);

// Initial fetch
fetchAndUpdateScores();
