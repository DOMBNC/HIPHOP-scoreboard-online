let currentImageIndex = 0;
let contestantsData = {};

function changeBackgroundImage() {
    // Cycle through the images array
    currentImageIndex = (currentImageIndex + 1) % images.length;
    document.body.style.backgroundImage = `url('${images[currentImageIndex]}')`;
}

// Event listener for window resize
window.addEventListener('resize', changeBackgroundImage);

// function fetchAndUpdateScores() {
//     fetch('/control-display?format=json')
//         .then(response => response.json())
//         .then(data => {
//             const { judges, rounds } = data;
//             const headerRow = document.getElementById('header-row');
//             const tbody = document.getElementById('results-tbody');
//             let redTotalPoints = 0;
//             let blueTotalPoints = 0;

//             headerRow.innerHTML = '';
//             tbody.innerHTML = '';

//             // Create table header
//             judges.forEach(judge => {
//                 const th = document.createElement('th');
//                 th.textContent = judge;
//                 headerRow.appendChild(th);
//             });

//             // Create table rows for each round
//             rounds.forEach((roundData) => {
//                 const tr = document.createElement('tr');
//                 let redCount = 0;
//                 let blueCount = 0;

//                 judges.forEach(judge => {
//                     const td = document.createElement('td');
//                     const color = roundData[judge] || '';
//                     td.className = `result-color-box ${color}`;
//                     tr.appendChild(td);

//                     if (color === 'red') redCount++;
//                     if (color === 'blue') blueCount++;
//                 });

//                 if (redCount > blueCount) redTotalPoints++;
//                 else if (blueCount > redCount) blueTotalPoints++;

//                 tbody.appendChild(tr);
//             });

//             document.getElementById('red-points').textContent = redTotalPoints;
//             document.getElementById('blue-points').textContent = blueTotalPoints;
//         })
//         .catch(error => console.error('Error fetching scores:', error));
// }

// // Fetch and update scores every 1 second
// setInterval(fetchAndUpdateScores, 1000);

// // Initial fetch
// fetchAndUpdateScores();

// Reset scores event
document.getElementById('resetButton').addEventListener('click', function () {
    fetch('/api/reset-scores', {
        method: 'POST',
    }).then(response => {
        if (response.ok) {
            alert('Scores reset successfully!');
        } else {
            alert('Failed to reset full.');
        }
    });
    localStorage.clear();
});

// Reset theo round cụ thể hoặc reset toàn bộ
document.getElementById('reset-color-form').addEventListener('submit', function (event) {
    event.preventDefault(); // Ngăn form reload trang

    const roundInput = document.getElementById('round').value; // Lấy giá trị từ ô nhập round
    const requestBody = roundInput ? { round: parseInt(roundInput) } : { round: null }; // Xác định request body

    // Gửi yêu cầu đến API
    fetch('/api/reset-colors', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
    })
        .then(response => response.json())
        .then(data => {
            if (data.message) {
                alert(data.message); // Hiển thị thông báo thành công/lỗi từ server
            }
            fetchAndUpdateScores(); // Cập nhật giao diện sau khi reset
        })
        .catch(error => {
            console.error('Error:', error);
            alert('Failed to reset colors.');
        });
});

function uploadImagesAndMessages() {
    const serverAddress = window.location.hostname;
    // Lấy các phần tử trong form
    const fileInput1 = document.getElementById('preview-image-1').src;
    const fileInput2 = document.getElementById('preview-image-2').src;
    const messageInput1 = document.getElementById('message-1');
    const messageInput2 = document.getElementById('message-2');
    const ws = new WebSocket(`ws://${serverAddress}:3000`);

    // Gửi thông báo khi kết nối WebSocket thành công
    ws.onopen = () => {
        console.log('Connected to WebSocket');
    };

    ws.onmessage = function (event) {
        const [imageLink1, imageLink2, message1, message2] = event.data.split('|');
        const relativePath1 = new URL(imageLink1).pathname;
        const relativePath2 = new URL(imageLink2).pathname;

        document.getElementById('preview-image-1').src = relativePath1;
        document.getElementById('preview-image-2').src = relativePath2;
        document.getElementById('message-1').value = message1;
        document.getElementById('message-2').value = message2;

        // Save to localStorage so it persists on page reload
        localStorage.setItem('blue-team-image', imageLink1);
        localStorage.setItem('red-team-image', imageLink2);
        localStorage.setItem('blue-team-name', message1);
        localStorage.setItem('red-team-name', message2);
    };


    // Gửi tin nhắn
    const message1 = messageInput1.value;
    const message2 = messageInput2.value;
    // Tải lên file ảnh
    fetch('/api/upload', {
        method: 'POST',
    })
        .then(response => response.json())
        .then(() => {
            ws.send(fileInput1 + "|" + fileInput2 + "|" + message1 + "|" + message2); // Gửi mảng chứa đường dẫn ảnh
        })
        .catch(error => console.error('Error:', error));
};
// }
// Gắn sự kiện vào nút upload
document.getElementById('upload').addEventListener('click', uploadImagesAndMessages);
// Function to update the preview image and file name
function updatePreview(inputId, previewId, fileNameId, storageKey) {
    const fileInput = document.getElementById(inputId);
    const previewImage = document.getElementById(previewId);
    const fileNameSpan = document.getElementById(fileNameId);

    // Load stored image when page loads
    const storedImage = localStorage.getItem(storageKey);
    if (storedImage) {
        previewImage.src = storedImage;
    }

    fileInput.addEventListener('change', function (event) {
        const file = event.target.files[0]; // Get the selected file
        if (file) {
            const fileURL = URL.createObjectURL(file);
            previewImage.src = fileURL;
            previewImage.style.display = "block";
            fileNameSpan.textContent = file.name;

            // Store image URL
            localStorage.setItem(storageKey, fileURL);
        } else {
            previewImage.src = "default-image.jpg";
            previewImage.style.display = "none";
            fileNameSpan.textContent = "No file selected";
        }
    });
}

async function populateContestantSuggestions() {
    try {
        const response = await fetch('/api/contestants');
        if (!response.ok) {
            throw new Error('Failed to fetch contestants list');
        }
        const contestants = await response.json();

        const datalist = document.getElementById('contestant-list');

        datalist.innerHTML = '';
        contestantsData = {};

        contestants.forEach(Object => {
            const option = document.createElement('option');
            option.value = Object.name;
            datalist.appendChild(option);

            contestantsData[Object.name.toLowerCase()] = Object;
        });

    } catch (error) {
        console.error('Error populating contestant suggestions:', error);
    }
}

document.getElementById('addContestantButton').addEventListener('click', function () {
    const contestantNameInput = document.getElementById('contestantName');
    const contestantImageInput = document.getElementById('contestantImageInput');

    const name = contestantNameInput.value.trim();
    const imageFile = contestantImageInput.files[0];

    // Kiểm tra đầu vào
    if (!name || !imageFile) {
        alert('Vui lòng nhập tên và chọn ảnh cho thí sinh.');
        return;
    }
    const formData = new FormData();

    formData.append('name', name);
    formData.append('image', imageFile);

    fetch('/api/contestant', {
        method: 'POST',
        body: formData
    }).then(response => {
        if (response.ok) {
            alert('Contestant added successfully!');
            populateContestantSuggestions();
        } else {
            alert('Failed to add contestant.');
        }
    });
});

document.getElementById('deleteContestantButton').addEventListener('click', function () {
    const contestantNameInput = document.getElementById('contestantName');

    const name = contestantNameInput.value.trim();

    // Kiểm tra đầu vào
    if (!name) {
        alert('Vui lòng nhập tên cho thí sinh.');
        return;
    }
    const formData = new FormData();

    formData.append('name', name);
    const encodedName = encodeURIComponent(name);

    fetch(`/api/contestant/${encodedName}`, {
        method: 'DELETE',
        body: formData
    }).then(response => {
        if (response.ok) {
            alert('Contestant deleted successfully!');
            populateContestantSuggestions();
        } else {
            alert('Failed to delete contestant.');
        }
    });
});

function handleTeamSelection(event) {
    const inputElement = event.target;
    const teamId = inputElement.id === 'message-1' ? '1' : '2';
    const previewImage = document.getElementById(`preview-image-${teamId}`);

    const selectedName = inputElement.value.toLowerCase();
    const contestant = contestantsData[selectedName];

    if (contestant && contestant.image_path) {
        previewImage.src = contestant.image_path;
    } else {
        previewImage.src = 'default-image.jpg';
    }
}

document.getElementById('contestantImageInput').addEventListener('change', function (event) {
    const file = event.target.files[0];
    const previewImage = document.getElementById('preview-image');

    if (file) {
        const fileURL = URL.createObjectURL(file);
        previewImage.src = fileURL;
    } else {
        previewImage.src = "default-image.jpg";
    }
});

document.addEventListener('DOMContentLoaded', () => {
    populateContestantSuggestions();

    document.getElementById('message-1').addEventListener('input', handleTeamSelection);
    document.getElementById('message-2').addEventListener('input', handleTeamSelection);
});