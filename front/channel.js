const { SkyWayContext, SkyWayRoom, SkyWayStreamFactory } = skyway_room;

// バックエンドより取得したトークン、room-idを設定します。
const token= "";
const room_id = "xxxxx";

(async () => {
    const localVideo = document.getElementById('local-video');
    const buttonArea = document.getElementById('button-area');
    const remoteMediaArea = document.getElementById('remote-media-area');
    const roomNameInput = document.getElementById('room-name');

    const joinButton = document.getElementById('join');

    // カメラ映像、マイク音声の取得
    const { audio, video } =
        await SkyWayStreamFactory.createMicrophoneAudioAndCameraStream();
    video.attach(localVideo);
    await localVideo.play();

    // room の作成と入室
    joinButton.onclick = async () => {
        if (roomNameInput.value === '') return;

        const context = await SkyWayContext.Create(token);
        const room = await SkyWayRoom.Find(context, {
            id: room_id,
        });
        // 自分の ID を表示するために、me.id を span 要素に格納します。
        const me = await room.join();

        // 自分の映像と音声を publish する
        await me.publish(audio);
        await me.publish(video);

        // 相手の映像と音声を subscribe する
        const subscribeAndAttach = (publication) => {
            if (publication.publisher.id === me.id) return;

            const subscribeButton = document.createElement('button');
            subscribeButton.textContent = `${publication.publisher.id}: ${publication.contentType}`;
            buttonArea.appendChild(subscribeButton);

            // subscribe ボタンが押されたら、相手の映像と音声を subscribe する
            subscribeButton.onclick = async () => {
                const { stream } = await me.subscribe(publication.id);

                let newMedia;
                switch (stream.track.kind) {
                    case 'video':
                        newMedia = document.createElement('video');
                        newMedia.playsInline = true;
                        newMedia.autoplay = true;
                        break;
                    case 'audio':
                        newMedia = document.createElement('audio');
                        newMedia.controls = true;
                        newMedia.autoplay = true;
                        break;
                    default:
                        return;
                }
                stream.attach(newMedia);
                remoteMediaArea.appendChild(newMedia);
            };
        };
        room.publications.forEach(subscribeAndAttach);
        room.onStreamPublished.add((e) => subscribeAndAttach(e.publication));
    };
})();

